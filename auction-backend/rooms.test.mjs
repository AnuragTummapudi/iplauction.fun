// Run with node --test auction-backend/rooms.test.mjs after installing both apps.
import { buildMini2027Queue, MINI_2027_SETS } from '../boom/app/data/mini2027.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';

const { io } = createRequire(new URL('../boom/package.json', import.meta.url))('socket.io-client');

test('2027 list preserves published sets, prices and overseas markers', () => {
    const queue = buildMini2027Queue();
    assert.equal(MINI_2027_SETS.length, 40);
    assert.equal(queue.length, 296);
    assert.equal(new Set(queue.map(p => p.name)).size, 296);
    assert.equal(queue.filter(p => p.overseas).length, 82);
    assert.equal(queue[0].name, 'Mayank Agarwal');
    assert.equal(queue[0].base, 0.75);
    assert.equal(queue[1].base, 2);
    assert.equal(queue[1].overseas, true);
    assert.match(queue[5].setName, /^Set 2 \/ AL1/);
    assert.equal(queue.at(-1).name, 'Pavan Rathnayake');
    assert.ok(queue.every((p, i) => p.id === i && p.base > 0 && p.base <= 2));
});

async function setup(t) {
    const db = new Map();
    let offline = true;
    const redis = createServer(async (req, res) => {
        let body = '';
        for await (const chunk of req) body += chunk;
        const commands = JSON.parse(body);
        const run = ([cmd, key, value]) => {
            if (offline) return { error: 'test outage' };
            switch (cmd.toLowerCase()) {
                case 'ping': return { result: 'PONG' };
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
    return { url, connect, list, db, restoreRedis: () => { offline = false; } };
}

test('2027 public and private rooms, server queue, multiplayer bids and reconnect', { timeout: 15000 }, async t => {
    const { connect, list, restoreRedis } = await setup(t);
    restoreRedis();
    const host = await connect();
    const guest = await connect();
    const hidden = await connect();
    const classic = await connect();
    const auctionMode = 'mini2027';
    const { code } = await host.emitWithAck('create-room', { playerId: 'one', playerName: 'Host', auctionMode });
    await hidden.emitWithAck('create-room', { playerId: 'two', playerName: 'Private', auctionMode, isPrivate: true });
    await classic.emitWithAck('create-room', { playerId: 'three', playerName: 'Classic', auctionMode: 'mini' });
    assert.equal((await list()).totalRooms, 2);
    const preview = await list('?preview=1&mode=mini2027');
    assert.deepEqual(preview.active.map(room => room.code), [code]);
    assert.equal(preview.totalRooms, 1);
    const join = { code, playerName: 'Guest', playerId: 'four' };
    assert.equal((await guest.emitWithAck('join-room', join)).auctionMode, auctionMode);
    assert.ok((await host.emitWithAck('select-team', { teamId: 'MI' })).ok);
    assert.ok((await guest.emitWithAck('select-team', { teamId: 'CSK' })).ok);
    const start = once(guest, 'game-started');
    assert.ok((await host.emitWithAck('start-game', { playerQueue: [{ name: 'Wrong', base: 1 }] })).ok);
    const [state] = await start;
    assert.deepEqual(state.playerQueue, buildMini2027Queue());
    assert.equal(state.currentBid, 0.75);
    assert.ok((await guest.emitWithAck('place-bid', {})).ok);
    assert.ok((await host.emitWithAck('place-bid', {})).ok);
    guest.disconnect();
    const restored = await (await connect()).emitWithAck('join-room', join);
    assert.equal(restored.gameState.currentBid, 0.85);
    assert.equal(restored.gameState.auctionMode, auctionMode);
    assert.deepEqual(restored.gameState.playerQueue, state.playerQueue);
});

test('live directory, outage, reconnect, compact bids and cold restore', { timeout: 15000 }, async t => {
    const { url, connect, list, db, restoreRedis } = await setup(t);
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
    restoreRedis();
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

test('private rooms are watch-only while live and expose no invite or manager details', { timeout: 15000 }, async t => {
    const { connect, list, restoreRedis, url } = await setup(t);
    restoreRedis();
    const host = await connect();
    const viewer = await connect();
    const identity = { playerId: 'secret-id', playerName: 'secret-host', roomName: 'secret-title' };
    const { code } = await host.emitWithAck('create-room', { ...identity, auctionMode: 'mini2027', isPrivate: true });
    assert.deepEqual((await list()).privateLive, []);
    await host.emitWithAck('select-team', { teamId: 'MI' });
    await host.emitWithAck('start-game', { playerQueue: [] });
    const directory = await list('?mode=mini2027');
    assert.deepEqual(directory.active, []);
    assert.equal(directory.privateLive.length, 1);
    const [listing] = directory.privateLive;
    assert.deepEqual(listing.teams, ['MI']);
    assert.equal(listing.isPrivate, true);
    assert.equal(listing.mode, 'mini2027');
    assert.equal((await fetch(url + '/api/rooms/' + code)).status, 404);
    assert.deepEqual((await list('?preview=1')).privateLive, []);
    const { watchId } = listing;
    assert.ok(watchId && watchId !== code);
    const invalid = once(viewer, 'private-ended');
    viewer.emit('watch-private', { watchId: code });
    await invalid;
    const initial = once(viewer, 'private-state');
    viewer.emit('watch-private', { watchId });
    const [view] = await initial;
    assert.equal(view.player, 'Mayank Agarwal');
    assert.equal(view.bid, 0.75);
    assert.equal((await viewer.emitWithAck('select-team', { teamId: 'CSK' })).ok, false);
    assert.equal((await viewer.emitWithAck('place-bid', {})).ok, false);
    assert.equal((await viewer.emitWithAck('join-room', { code: watchId, playerId: 'viewer' })).ok, false);
    // An empty or stale cleanup message must not interrupt the current stream.
    viewer.emit('unwatch-private', null);
    viewer.emit('unwatch-private', { watchId: 'another-room' });
    const update = once(viewer, 'private-state');
    assert.ok((await host.emitWithAck('place-bid', {})).ok);
    const [bid] = await update;
    assert.equal(bid.leader, 'MI');
    const payload = JSON.stringify([listing, view, bid]);
    for (const value of [code, ...Object.values(identity), host.id, 'chatLog', 'playerQueue']) {
        assert.ok(!payload.includes(value));
    }
    const ended = once(viewer, 'private-ended');
    host.disconnect();
    await ended;
    assert.deepEqual((await list()).privateLive, []);
    const reconnect = await connect();
    assert.ok((await reconnect.emitWithAck('join-room', { code, ...identity })).ok);
    assert.equal((await list()).privateLive[0].watchId, watchId);
    const watchAgain = once(viewer, 'private-state');
    viewer.emit('watch-private', { watchId });
    await watchAgain;
    const trade = once(viewer, 'private-state');
    reconnect.emit('end-game');
    assert.equal((await trade)[0].phase, 'trade');
    assert.ok((await reconnect.emitWithAck('start-selection-phase', {})).ok);
    const finished = once(viewer, 'private-ended');
    assert.ok((await reconnect.emitWithAck('finalize-selection', {})).ok);
    await finished;
    assert.deepEqual((await list()).privateLive, []);
    assert.deepEqual((await list()).completed, []);
});
