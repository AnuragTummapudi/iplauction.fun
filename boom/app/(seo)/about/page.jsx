import Link from 'next/link';
import { createMetadata } from '../../lib/seo';
import '../seo.css';

export const metadata = createMetadata({
  title: 'About our multiplayer IPL auction game',
  description: 'How iplauction.fun runs free cricket auctions, where the player profiles come from and what the game statistics mean.',
  path: '/about',
});

export default function About() {
  return (
    <main className="seo-page">
      <Link href="/" className="seo-home">iplauction.fun</Link>
      <section className="seo-hero">
        <p className="seo-kicker">About the game</p>
        <h1>Run a cricket auction with your friends</h1>
        <p>iplauction.fun is an independent, free browser game. Each manager picks a franchise, bids with a virtual purse and chooses a playing XI. A shared clock keeps the auction moving.</p>
        <div className="seo-actions"><Link href="/room?action=create">Create a room</Link><Link href="/faq">Read the FAQ</Link></div>
      </section>
      <section className="seo-content">
        <div>
          <h2>What the numbers mean</h2>
          <p>Player profiles draw on IPL and CricAPI data. The directory lists reference prices. Each game mode sets its own player pool, and the people in your room decide the final prices.</p>
          <p>All purses and squad ratings belong to the simulator. There are no cash stakes or payouts. The game has no affiliation with the IPL, BCCI or any franchise.</p>
          <p>Keep private links within your group. Anyone with the code can try to enter. Community statistics use completed public rooms only.</p>
        </div>
        <aside><h2>Explore</h2><nav>
          <Link href="/players">Player profiles</Link><Link href="/auction-insights">Community stats</Link>
          <a href="https://github.com/AnuragTummapudi/iplauction.fun">Source on GitHub</a>
        </nav></aside>
      </section>
    </main>
  );
}
