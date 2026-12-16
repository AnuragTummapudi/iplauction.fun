'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './MiniLaunch.module.css';

export const miniHref = '/room?mode=mini2027';
const dismissedKey = 'ipl-mini-2027-dismissed';

export default function MiniLaunch() {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    try {
      if (sessionStorage.getItem(dismissedKey)) return;
    } catch { /* Storage may be disabled. */ }
    element.showModal();
    return () => element.close();
  }, []);

  function dismiss() {
    try { sessionStorage.setItem(dismissedKey, '1'); } catch { /* Optional preference. */ }
    dialog.current.close();
  }

  return (
    <dialog ref={dialog} className={styles.ticket} aria-labelledby="mini-title"
      onCancel={dismiss} onClick={event => { if (event.target === dialog.current) dismiss(); }}>
      <div className={styles.body}>
        <button className={styles.close} type="button" aria-label="Close announcement" onClick={dismiss}>×</button>
        <div className={styles.art}>
          <Image unoptimized src="/mini-2027.webp" width={178} height={178} alt="" />
        </div>
        <p className={styles.kicker}>Bidding is open</p>
        <h2 id="mini-title">IPL 2027<br />Mini Auction</h2>
        <p className={styles.copy}>296 players across 40 sets. Create a room or join friends for the first bid.</p>
        <Link href={miniHref} onClick={dismiss}>Play Now <span aria-hidden="true">→</span></Link>
      </div>
    </dialog>
  );
}
