'use client';

import { useState } from 'react';

export default function Calculator() {
  const [purse, setPurse] = useState('120');
  const [spent, setSpent] = useState('72');
  const [slots, setSlots] = useState('6');
  const [reserve, setReserve] = useState('0.5');
  const fields = [
    ['Starting purse (₹ Cr)', purse, setPurse],
    ['Already spent (₹ Cr)', spent, setSpent],
    ['Open slots including this player', slots, setSlots],
    ['Reserve per other slot (₹ Cr)', reserve, setReserve],
  ];
  const valid = fields.every(([, v]) => v !== '' && +v >= 0 && +v <= 1000)
    && +purse > 0 && Number.isInteger(+slots) && +slots >= 1 && +slots <= 25 && +spent <= +purse;
  const left = Math.round(purse * 100) - Math.round(spent * 100);
  const cap = left - (slots - 1) * Math.round(reserve * 100);
  return (
    <section className="planner">
      <h2>What can I spend on the next player?</h2>
      <div className="planner-fields">
        {fields.map(([label, value, setter], i) => (
          <label key={label}>{label}
            <input type="number" min={i === 2 ? 1 : 0} max={i === 2 ? 25 : 1000} step={i === 2 ? 1 : 0.01}
              value={value} onChange={e => setter(e.target.value)} />
          </label>
        ))}
      </div>
      <output aria-live="polite">{!valid ? 'Enter a positive purse, spending within budget and 1–25 open slots.'
        : cap < 0 ? 'The reserve exceeds your remaining purse.'
        : `₹${(cap / 100).toFixed(2)} Cr for this player · ₹${(left / 100).toFixed(2)} Cr left before bidding`}</output>
      <p>The suggested limit keeps your chosen reserve for every other open slot. Actual bids follow the room’s increments.</p>
    </section>
  );
}
