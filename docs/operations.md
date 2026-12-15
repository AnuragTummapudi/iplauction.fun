# Release checks

## Deployment

- **Vercel** builds the Next.js app in `boom`. Allow imports from the repository’s shared directory. Set `NEXT_PUBLIC_BACKEND_URL` and server-only `BACKEND_URL` to the same HTTPS backend origin. A public URL change requires a new frontend build.
- **Render** uses the repository root, `npm run build` and `npm start`. Keep a single instance until room state and socket membership can be coordinated across instances. Deploy between auctions when possible.
- **Upstash** supplies `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to Render. The socket origin list must include `https://www.iplauction.fun`. Use a separate development database.
- Keep the previous deployment available for rollback. Confirm the apex domain redirects to www, the room list returns HTTP 200 and an invited browser can join a private lobby. Check that private rooms are absent from public listings.

## Search and discovery

Keep existing paths and the www canonical host. Keep room codes, live sessions and results out of the sitemap. Run `node boom/scripts/check-search.mjs` after the frontend build to check every sitemap page.

In Search Console, verify the domain property and submit [sitemap.xml](https://www.iplauction.fun/sitemap.xml) once. Use URL Inspection on changed pages. Compare equal date ranges in Performance, filter by page and query, and write answers to recurring questions on the relevant page. Do not request indexing for individual rooms.

## Usage

The existing Google Analytics tag receives `room_created`, `room_joined`, `invite_share_clicked`, `auction_started`, `auction_completed` and `results_share_clicked`. These are browser events. Each connected participant may record a start or finish. A share click does not prove a message was sent. No names or codes are included as custom event parameters.

The public community page aggregates sales from up to 30 completed public games in the preceding 48 hours. Treat it as a recent sample. It excludes private games and does not measure unique visitors.
