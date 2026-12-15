import Link from 'next/link';
import { getBackendUrl } from '../../lib/backendUrl';
import { createMetadata } from '../../lib/seo';
import '../seo.css';

export const revalidate = 900;
export const metadata = createMetadata({
  title: 'Community IPL auction stats – Completed mock auctions',
  description: 'See how many players were sold in recent public games on iplauction.fun and how the sample is calculated.',
  path: '/auction-insights',
});

async function sample() {
  try {
    const response = await fetch(`${getBackendUrl()}/api/rooms`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(4500) });
    if (!response.ok) return null;
    const { completed } = await response.json();
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    const games = completed.filter(r => Number(r.finishedAt) >= cutoff && r.status === 'finished' && !r.isPrivate && Number.isInteger(r.totalSold) && r.totalSold >= 0).slice(0, 30);
    return { count: games.length, sold: games.reduce((n, game) => n + game.totalSold, 0) };
  } catch {
    return null;
  }
}

export default async function Insights() {
  const stats = await sample();
  return (
    <main className="seo-page">
      <Link href="/" className="seo-home">iplauction.fun</Link>
      <section className="seo-hero">
        <p className="seo-kicker">Community stats</p>
        <h1>Recent mock auctions</h1>
        <p>How many players did teams sign in public games on iplauction.fun?</p>
        <div className="seo-actions"><Link href="/room?action=browse">View live rooms</Link><Link href="/ipl-team-builder">Pick an XI</Link></div>
      </section>
      <section className="seo-band">
        {stats?.count ? <div className="seo-grid">
          <article><h2>{stats.count}</h2><p>Completed public games</p></article>
          <article><h2>{stats.sold}</h2><p>Player purchases across all teams</p></article>
          <article><h2>{(stats.sold / stats.count).toFixed(1)}</h2><p>Purchases per game</p></article>
        </div> : <p>{stats ? 'No completed public auctions are available yet.' : 'The results service is temporarily unavailable.'}</p>}
      </section>
      <section className="seo-faq">
        <h2>How we count</h2>
        <p>We sample up to 30 recent completed public games with sale counts from the last 48 hours. A player sold in two different rooms counts twice. Unsold players and private rooms are excluded. These are simulated purchases across game modes, independent of official IPL results.</p>
        <p>Totals refresh on demand, with a 15-minute cache. A game with 60 sales and one with 80 would average 70 sales per game.</p>
      </section>
    </main>
  );
}
