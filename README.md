![iplauction.fun — a red cricket ball on a cream background](docs/iplauction.webp)

[Play online](https://www.iplauction.fun/) · [Host a room](https://www.iplauction.fun/room?action=create) · [Game rules](https://www.iplauction.fun/ipl-auction-rules) · [Community stats](https://www.iplauction.fun/auction-insights)

A multiplayer cricket auction game for the browser. Up to ten friends manage franchises, compete for players with a virtual purse and select their playing XIs. A spectator can follow the same auction without taking a team.

## How a bid travels

1. The browser sends a bid over Socket.IO. The Node.js server checks the player’s team, remaining purse, overseas allowance and squad capacity.
2. The server updates the clock and broadcasts the bid, leader and recent bids. Clients merge those fields into the existing auction state.
3. The server serializes saves per room and stores the player queue separately in Redis. A reconnecting client receives a full snapshot.

The live directory uses socket presence on **one backend instance**. Redis stores recovery data. Reading the directory never starts an auction clock.

## Code map

| Location | Responsibility |
| --- | --- |
| [boom/app](boom/app) | Next.js routes, game context and public pages |
| [boom/app/(seo)](boom/app/%28seo%29) | Guides, purse calculator, XI builder and public statistics |
| [boom/src](boom/src) | Socket client, auction components and player sets |
| [auction-backend](auction-backend) | Express routes, Socket.IO event handlers and Redis persistence |
| [shared](shared) | Match schedule and server-side admin authentication |
| [docs](docs) | Release checks and repository artwork |

## Run locally

Use Node.js 22 and npm. Create a development Upstash Redis database and put its REST URL and token in `auction-backend/.env`. Keep credentials out of the browser environment.

```sh
git clone https://github.com/AnuragTummapudi/iplauction.fun.git
cd iplauction.fun
npm ci --prefix auction-backend
npm ci --prefix boom
cp auction-backend/.env.example auction-backend/.env
```

Set `SOCKET_CORS_ORIGINS=http://localhost:3000` in the backend file. After filling in the Redis values, run each command in a separate terminal from the repository root.

```sh
npm run dev --prefix auction-backend
npm run dev --prefix boom
```

Open [localhost:3000](http://localhost:3000). Use a second browser profile to join as another manager.

## Verify

```sh
node --test auction-backend/rooms.test.mjs
npm run build --prefix boom
node boom/scripts/check-search.mjs
```

The integration test uses local Socket.IO clients and a simulated Redis REST endpoint. It checks room visibility, an outage, reconnects, compact bid updates and snapshot recovery.

See [deployment and search checks](docs/operations.md) for the production setup.

---

Independent fan project. No affiliation with the IPL, BCCI or any franchise. All game budgets are virtual.
