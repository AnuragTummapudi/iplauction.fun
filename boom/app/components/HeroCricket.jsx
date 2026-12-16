'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AuctionTitle from './AuctionTitle';
import { mountMatch } from './heroMatch';
import styles from './HeroCricket.module.css';

export default function HeroCricket() {
  const canvas = useRef(null);
  const match = useRef(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const game = mountMatch(canvas.current, setReady, setPaused, setMessage);
    match.current = game;
    return () => game.destroy();
  }, []);

  const toggle = paused ? 'Play cricket animation' : 'Pause cricket animation';
  return (
    <div className={styles.pitch}>
      <h1 className={styles.title}>
        <span>IPL Auction Online Game</span>
        <AuctionTitle />
      </h1>
      <p className={styles.copy}>
        Take charge of one of <strong>10 franchises</strong> with a <strong>₹120 Cr</strong> purse.
        Bid live against your friends and build your dream IPL squad.
      </p>
      <div className={styles.actions}>
        <Link href="/room?action=create">Play Now — Free</Link>
        <Link href="/room?action=browse">Live Rooms</Link>
        <Link href="/room?action=join-code">Join a Room</Link>
      </div>
      <canvas ref={canvas} aria-hidden="true" />
      {ready && <>
        <button className={styles.bowler} onClick={() => match.current.six()} aria-label="Bowl a ball for a six">
          <span>Tap for six
            <svg viewBox="0 0 42 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 16Q16 -2 38 9M32 2L39 9L30 13" />
            </svg>
          </span>
        </button>
        <button className={styles.pause} onClick={() => match.current.toggle()} aria-label={toggle} title={toggle}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M4 1L15 8L4 15Z' : 'M3 2H6V14H3ZM10 2H13V14H10Z'} />
          </svg>
        </button>
        <span className={styles.feedback} role="status">{message}</span>
      </>}
    </div>
  );
}
