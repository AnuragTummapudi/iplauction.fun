import { useEffect, useRef, useState } from 'react';
import { useGame } from '../GameContext';
import styles from './PrivateWatch.module.css';

const price = value => '₹' + Number(value).toFixed(2) + ' Cr';

export default function PrivateWatch({ watchId, mode, onClose }) {
  const { on, emit } = useGame();
  const dialog = useRef(null);
  const [view, setView] = useState(null);
  const [message, setMessage] = useState('Connecting to the auction…');

  useEffect(() => {
    const panel = dialog.current;
    panel.showModal();
    let timeout;
    const subscribe = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => setMessage('Unable to connect. Close and try again.'), 10000);
      emit('watch-private', { watchId });
    };
    const stop = text => {
      clearTimeout(timeout);
      setMessage(text);
      setView(null);
    };
    const off = [
      on('private-state', data => {
        if (data.watchId !== watchId) return;
        clearTimeout(timeout);
        setView(data);
      }),
      on('private-tick', data => {
        if (data.watchId === watchId) setView(prev => prev && { ...prev, timer: data.timer });
      }),
      on('private-ended', data => {
        if (data.watchId === watchId) stop('This room is no longer live.');
      }),
      on('disconnect', () => stop('Connection lost. Reconnecting…')),
      on('connect', subscribe),
    ];
    subscribe();
    return () => {
      clearTimeout(timeout);
      off.forEach(remove => remove());
      emit('unwatch-private', { watchId });
      panel.close();
    };
  }, [watchId, on, emit]);

  const postAuction = view?.phase === 'trade' || view?.phase === 'selection';
  return (
    <dialog className={styles.panel} ref={dialog} aria-labelledby="watch-title" onCancel={onClose}>
      <header>
        <div>
          <small>Private · Watch only · #{watchId.slice(0, 4)}</small>
          <h2 id="watch-title">{mode}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close spectator view">×</button>
      </header>
      {!view ? <p role="status">{message}</p> : <>
        <section className={styles.score}>
          {postAuction ? <h3>{view.phase === 'trade' ? 'Player swaps' : 'Choosing the playing XI'}</h3> : <>
            <small>{view.phase === 'bidding' ? (view.paused ? 'Paused' : 'Live bidding · ' + view.timer + 's') : view.phase}</small>
            <h3>{view.player}</h3>
            <strong>{price(view.bid)}</strong> · {view.leader || 'Base price'}
          </>}
        </section>
        <table>
          <thead><tr><th>Team</th><th>Squad</th><th>Purse left</th></tr></thead>
          <tbody>{view.teams.map(team => (
            <tr key={team.id} className={team.id === view.leader ? styles.leading : undefined}>
              <th scope="row">{team.id}</th><td>{team.size}</td><td>{price(team.purse)}</td>
            </tr>
          ))}</tbody>
        </table>
        {view.sales.length > 0 && <table>
          <thead><tr><th>Recent players</th><th>Team</th><th>Price</th></tr></thead>
          <tbody>{view.sales.map((sale, i) => (
            <tr key={i}><td>{sale.name}</td><td>{sale.team || '—'}</td><td>{sale.team ? price(sale.price) : 'Unsold'}</td></tr>
          ))}</tbody>
        </table>}
      </>}
    </dialog>
  );
}
