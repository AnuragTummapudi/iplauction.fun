import Link from 'next/link';
import JsonLd from '../../components/JsonLd';
import { coreFaqs, createMetadata, faqSchema } from '../../lib/seo';
import '../seo.css';

export const metadata = createMetadata({
  title: 'IPL auction game FAQ – Rooms, invites and reconnecting',
  description: 'How to create a private IPL auction, join from a phone, recover your team and use the game’s virtual purse.',
  path: '/faq',
});

const questions = [...coreFaqs,
  { question: 'Why is my room missing from Live Rooms?', answer: 'Private lobbies are hidden until the host starts. Share the invite link with your players. Once live, anyone can watch under In Progress without a code. A public lobby also disappears when everyone disconnects. Reopen the original invite promptly in the same browser.' },
  { question: 'How many friends can play?', answer: 'A standard auction supports up to ten managers, one per franchise. Other friends can join as spectators. Rivals uses two managers.' },
  { question: 'What happens if my connection drops?', answer: 'The browser tries to reconnect automatically. Use the original tab or reopen the invite on the same device and browser. Clearing site data or switching browsers can lose the identity tied to your team.' },
  { question: 'Can I join a private auction after it starts?', answer: 'New arrivals can watch. To manage a team, join before the host starts. Returning managers can reconnect to their existing teams.' },
  { question: 'How long can I see results?', answer: 'Completed snapshots are stored for up to 48 hours. Save your results while they are available. The public room list shows only the most recent public games.' },
];

export default function FAQ() {
  return (
    <main className="seo-page">
      <JsonLd data={faqSchema(questions)} />
      <Link href="/" className="seo-home">iplauction.fun</Link>
      <section className="seo-hero">
        <p className="seo-kicker">Game help</p><h1>IPL auction FAQ</h1>
        <div className="seo-actions"><Link href="/room?action=join-code">Enter a code</Link><Link href="/ipl-auction-rules">Game rules</Link></div>
      </section>
      <section className="seo-faq">
        {questions.map(({question,answer}) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>
    </main>
  );
}
