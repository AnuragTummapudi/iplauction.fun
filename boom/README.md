# iplauction.fun web client

The Next.js App Router lives in [app](app). Start with [GameContext.jsx](app/GameContext.jsx) for multiplayer state and [useSocket.js](src/useSocket.js) for the transport. Public metadata and structured data live in [seo.js](app/lib/seo.js).

Follow the [root setup guide](../README.md) to run both services. The frontend imports modules from [shared](../shared), so deploy from the full repository with `boom` as the Vercel root.
