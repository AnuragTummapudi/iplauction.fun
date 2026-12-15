'use client';

import { useState } from 'react';

export default function Builder({ players }) {
  const [query, setQuery] = useState('');
  const [xi, setXi] = useState([]);
  const overseas = xi.filter(p => p.country !== 'India').length;
  const matches = players.filter(p => !xi.includes(p) && p.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section className="planner">
      <h2>Pick your playing XI</h2>
      <output aria-live="polite">{xi.length}/11 selected · {overseas}/4 overseas · ₹{(xi.reduce((sum, p) => sum + p.base_price, 0) / 100).toFixed(2)} Cr at base prices</output>
      <p>Choose a name to remove it. These picks stay on this page and do not change your live auction.</p>
      <div className="planner-picks">{xi.map(p => (
        <button key={p.name} aria-label={`Remove ${p.name}`} onClick={() => setXi(xi.filter(item => item !== p))}>{p.name} ×</button>
      ))}</div>
      {xi.length === 11 ? <p>Your XI is complete. {xi.some(p => p.role === 'wicket_keeper') ? 'Check your bowling options before you play.' : 'Consider swapping in a wicketkeeper.'}</p> : <>
        <label>Find a player<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name" /></label>
        <div className="planner-list">
          {matches.length === 0 && <p>No unselected players match this name.</p>}
          {matches.map(p => (
            <button key={p.name} disabled={overseas === 4 && p.country !== 'India'} onClick={() => setXi([...xi, p])}>
              <strong>+ {p.name}</strong><span>{p.role.replaceAll('_', ' ')} · {p.country} · ₹{p.base_price} L</span>
            </button>
          ))}
        </div>
      </>}
    </section>
  );
}
