// Run with node --test auction-backend/rooms.test.mjs after installing both apps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

const { io } = createRequire(new URL('../boom/package.json', import.meta.url))('socket.io-client');

test('live directory, outage, reconnect, compact bids and cold restore', { timeout: 15000 }, async t => {
    const db = new Map();
    let offline = true;
    const redis = createServer(async (req, res) => {
        let body = '';
        for await (const chunk of req) body += chunk;
        const commands = JSON.parse(body);
        const run = ([cmd, key, value]) => {
            if (offline) return { error: 'test outage' };
            switch (cmd.toLowerCase()) {
                case 'get': return { result: db.has(key) ? Buffer.from(String(db.get(key))).toString('base64') : null };
                case 'set': db.set(key, value); return { result: 'OK' };
                case 'smembers': return { result: [] };
                case 'sadd': case 'srem': case 'expire': return { result: 1 };
                default: throw new Error(cmd);
            }
        };
        res.end(JSON.stringify(Array.isArray(commands[0]) ? commands.map(run) : run(commands)));
    });
    redis.listen(0, '127.0.0.1');
    await once(redis, 'listening');
    t.after(() => redis.close());
    const child = spawn(process.execPath, ['index.js'], {
        cwd: new URL('.', import.meta.url),
        env: { ...process.env, PORT: '0', UPSTASH_REDIS_REST_URL: 'http://127.0.0.1:' + redis.address().port, UPSTASH_REDIS_REST_TOKEN: 'test' },
    });
    t.after(() => child.kill());
    const [log] = await once(child.stdout, 'data');
    const url = 'http://127.0.0.1:' + String(log).match(/localhost:(\d+)/)[1];
    const list = async (query = '') => (await fetch(url + '/api/rooms' + query)).json();
    const connect = async () => {
        const socket = io(url, { transports: ['websocket'], reconnection: false });
        t.after(() => socket.disconnect());
        await once(socket, 'connect');
        return socket;
    };
    const host = await connect();
    const identity = { playerId: 'one', playerName: 'One' };
    const { code } = await host.emitWithAck('create-room', identity);
    const other = await connect();
    const hidden = await other.emitWithAck('create-room', { playerId: 'two', isPrivate: true });
    assert.equal((await fetch(url + '/api/rooms/' + hidden.code)).status, 404);
    assert.equal((await fetch(url + '/api/rooms/' + code)).status, 200);
    assert.deepEqual((await list()).active.map(r => r.code), [code]);
    assert.equal((await list('?preview=1')).totalRooms, 1);
    other.disconnect();
    await delay(100);
    offline = false;
    const replacement = await connect();
    const join = { ...identity, code: code.toLowerCase() };
    assert.equal((await replacement.emitWithAck('join-room', join)).code, code);
    host.disconnect();
    assert.equal((await replacement.emitWithAck('select-team', { teamId: 'CSK' })).ok, true);
    const playerQueue = [{ name: 'Test', base: 2 }];
    const started = once(replacement, 'game-started');
    assert.equal((await replacement.emitWithAck('start-game', { playerQueue })).ok, true);
    const [full] = await started;
    const bid = once(replacement, 'game-state');
    assert.equal((await replacement.emitWithAck('place-bid', {})).ok, true);
    const [patch] = await bid;
    assert.equal(patch.currentBidder, 'CSK');
    assert.ok(JSON.stringify(patch).length < JSON.stringify(full).length / 3);
    console.log('Full state and bid bytes', Buffer.byteLength(JSON.stringify(full)), Buffer.byteLength(JSON.stringify(patch)));
    replacement.disconnect();
    for (let i = 0; i < 100 && !JSON.parse(db.get('room:' + code) || '{}').players?.one?.offline; i++) await delay(20);
    assert.equal((await list()).totalRooms, 0);
    assert.ok(db.has('room_queue:' + code));
    const restored = await (await connect()).emitWithAck('join-room', join);
    assert.deepEqual(restored.gameState.playerQueue, playerQueue);
    assert.equal(restored.gameState.currentBidder, 'CSK');
    assert.equal((await list()).totalRooms, 1);
});
