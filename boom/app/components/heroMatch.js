// The two illustrated faces share one sprite. Arms, legs, bat and ball move
// independently in local coordinates, with the ball meeting the bat at t = 0.
const ink = '#081532';
const ivory = '#fff6df';
const yellow = '#ffc02b';
const red = '#ff4934';
const clamp = x => Math.min(1, Math.max(0, x));
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
const sequence = ['single', 'miss', 'six'];
const period = 5.8;
const flight = .94;

function drawMatch(ctx, sprite, field, time, shot, special) {
  const { width, height, seat, scale } = field;
  const t = time - (special ? 1.34 : 2.45);
  const six = shot === 'six';
  const miss = shot === 'miss';
  const { sin, cos, PI } = Math;
  const idle = time * 2 * PI / (special ? 3.5 : period);

  function at(x, y, angle, fn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    fn();
    ctx.restore();
  }
  function oval(x, y, rx, ry, color, line = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
    ctx.fillStyle = color;
    ctx.fill();
    if (line) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = line;
      ctx.stroke();
    }
  }
  function line(x, y, u, v, color, size) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function limb(x, y, u, v, color) {
    line(x, y, u, v, ink, 9);
    line(x, y, u, v, color, 5);
  }
  function glove(x, y) {
    oval(x, y, 8, 7, ivory, 2.3);
    oval(x - 4, y - 4, 4, 3, ivory, 1.5);
    line(x + 2, y - 2, x + 4, y - 1, ink, 1);
  }
  function leg(x, y, swing, direction) {
    const dx = 17 * sin(swing);
    const dy = 18 * cos(swing);
    limb(x, y, x + dx, y + dy, ivory);
    at(x + dx, y + dy, -.46 * swing, () => {
      ctx.scale(direction, 1);
      oval(4, 0, 11, 7, red, 2.6);
      line(-5, 4, 13, 4, ivory, 3);
      line(1, -4, 4, -3, ivory, 2);
    });
  }
  function ball(x, y, rotation) {
    at(x, y, rotation, () => {
      oval(0, 0, 7.3, 7.3, '#ff3c26', 1.3);
      ctx.strokeStyle = ivory;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-6, 0, 9, -.78, .78);
      ctx.stroke();
      oval(-3, -3, 1.5, 1, ivory);
    });
  }

  ctx.clearRect(-36, -160, width + 72, height + 283);
  ctx.lineCap = 'round';
  const anchorX = width * .80;
  const anchorY = seat - 31 * scale;
  const winding = ease((t + flight + .38) / .24) - ease((t + flight + .14) / .14);
  const release = ease((t + flight + .14) / .14);
  const settle = ease((t + flight - .1) / .55);
  const arm = -1.24 - winding * 1.35 + 1.53 * (release - settle);
  const handX = 24 + 29 * cos(arm);
  const handY = 4 + 29 * sin(arm);
  const lean = -.18 * winding + .15 * (release - settle);

  at(anchorX, anchorY, 0, () => {
    ctx.scale(scale, scale);
    at(0, 0, lean, () => {
      limb(-24, 8, -36, 21, red);
      glove(-36, 21);
      limb(23, 4, handX, handY, red);
      // Crop only the red face, including the flying headband.
      ctx.drawImage(sprite, 0, 0, 275, 280, -47, -43, 86, 76);
      glove(handX, handY);
      if (t < -flight || t > 2.1) ball(handX + 3, handY - 9, idle * 3);
    });
    for (const side of [-1, 1]) {
      leg(12 * side, 24, side * .29 + sin(idle * 5 + side * 1.1) * .48, side);
    }
  });

  const creaseX = width - 39 * scale;
  const creaseY = height - 43 * scale;
  const run = shot === 'single' ? clamp((t - .14) / 2.15) : 0;
  const stride = sin(run * PI);
  const distance = stride ** 2 * width * .63;
  const feet = sin(run * PI * 16) * stride;
  const jump = six ? Math.max(0, sin(clamp((t - .16) / .65) * PI)) : 0;
  const swing = ease((t + (miss ? .04 : .20)) / .4);
  const recovery = ease((t - .48) / .56);
  const backlift = ease((t + .78) / .5);
  const batAngle = 2.51 - backlift * .14 + swing * 1.78 - recovery * 1.64;
  const crouch = backlift * (1 - swing) * 4;
  const bob = crouch - jump * 18 - Math.abs(feet) * 6 + sin(idle * 3) * 1.2;
  const runningY = ease((t - .06) / .35) - ease((t - 2.03) / .35);
  const runnerX = creaseX - distance;
  const runnerY = creaseY + runningY * 86 * scale;

  at(runnerX, runnerY, 0, () => {
    ctx.scale(scale, scale);
    oval(0, 45, 38, 3, '#fff5d435');
    // Turn at the crease and settle back into the original batting stance.
    const turn = ease((run - .466) / .068) - ease((run - .92) / .08);
    ctx.scale(1 - turn * 2, 1);
    if (stride > .25) {
      for (let i = 0; i < 3; i++) line(35, i * 10, 54 + 10 * sin(t * 30 + i), i * 10, ivory, 2);
    }
    ctx.translate(0, bob);
    for (const side of [-1, 1]) leg(13 * side, 21, side * .24 + feet * side * 1.1, side);
    at(0, 0, -.18 * stride + .11 * (swing - recovery), () => {
      ctx.drawImage(sprite, 287, 0, 273, 280, -39, -48, 78, 79);
    });
    // Both gloves rotate around the same grip as the willow blade.
    const gripX = -29 + 11 * stride;
    const gripY = 17 + 3 * sin(t * 25) * stride;
    limb(19, 15, gripX + 5, gripY + 8, yellow);
    at(gripX, gripY, batAngle - stride * 1.3, () => {
      line(-10, 0, 22, 0, ink, 8);
      line(-10, 0, 22, 0, '#16b9bf', 4);
      ctx.beginPath();
      ctx.roundRect(12, -6, 37, 12, 3);
      ctx.fillStyle = '#ffdb8c';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      line(18, -4, 21, 4, red, 4);
      line(24, -4, 27, 4, ink, 2);
      glove(-5, 0);
      glove(6, 0);
    });
  });

  // A high lob drops into the bat's arc. The missed delivery passes under it.
  const contactX = creaseX - 66 * scale;
  const contactY = creaseY + (miss ? 36 : 13) * scale;
  const releaseX = anchorX + 54 * scale;
  const releaseY = anchorY + 12 * scale;
  function position(age) {
    if (age <= 0 || miss) {
      const f = (age + flight) / flight;
      return [
        releaseX + (contactX - releaseX) * f + 100 * scale * f * (1 - f),
        releaseY + (contactY - releaseY) * f * f,
      ];
    }
    const f = age / (six ? .86 : .72);
    return [
      contactX - f * (contactX + 70),
      six ? contactY - (contactY + 150) * f * (1.64 - .64 * f)
          : contactY + (34 - Math.abs(sin(f * 3 * PI)) * (42 - 33 * f)) * scale,
    ];
  }
  if (t >= -flight && t < .96) {
    const [x, y] = position(t);
    at(x, y, 0, () => {
      ctx.scale(scale, scale);
      for (let i = 6; i > 0; i--) {
        const age = t - i * .014;
        if (age < -flight || (age < 0 && t > 0)) continue;
        const [a, b] = position(age);
        ctx.globalAlpha = (7 - i) * .105;
        oval((a - x) / scale, (b - y) / scale, 7 - i, 7 - i, special ? '#55eeff' : yellow);
      }
      ctx.globalAlpha = 1;
      ball(0, 0, t * 17);
    });
  }
  if (!miss && t > 0 && t < .36) {
    at(contactX, contactY, 0, () => {
      ctx.scale(scale, scale);
      const f = t / .36;
      ctx.globalAlpha = 1 - f;
      for (let i = 0; i < 10; i++) {
        ctx.rotate(PI / 5);
        line(12 + f * 32, 0, 28 + f * 24, 0, i % 2 ? yellow : ivory, 3);
      }
    });
  }
  // A tap sends a comet through a small burst of confetti.
  if (special && t > 0 && t < 1.15) {
    at(contactX, contactY, 0, () => {
      ctx.scale(scale, scale);
      ctx.globalAlpha = 1 - ease((t - .5) / .65);
      const colors = [red, ivory, yellow, '#55eeff'];
      for (let i = 1; i <= 24; i++) {
        const speed = 105 + (i * 71 % 165);
        const x = cos(i * 2.4) * speed * t;
        const y = -Math.abs(sin(i * 2.4)) * speed * t + 132 * t * t;
        at(x, y, t * i, () => line(-3, 0, 3, 0, colors[i % colors.length], 3));
      }
    });
  }
  if (t > .11 && t < 1.58) {
    at(creaseX - 8 * scale, creaseY - (77 + ease((t - .11) * 3) * 22) * scale, -.14, () => {
      ctx.scale(scale, scale);
      ctx.globalAlpha = ease((t - .11) * 7) - ease((t - 1.18) * 2.5);
      ctx.font = 'italic 1000 29px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = ink;
      ctx.fillStyle = special ? '#55eeff' : yellow;
      const score = six ? 'SIX!' : miss ? 'DOT' : '+1';
      ctx.strokeText(score, 0, 0);
      ctx.fillText(score, 0, 0);
    });
  }
}

export function mountMatch(canvas, ready, setPaused, announce) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy() {} };
  const pitch = canvas.parentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sprite = new Image();
  let field, frame, last, visible = false, loaded = false;
  let paused = motion.matches;
  let time = 0, index = 0, special = false;
  setPaused(paused);

  function draw() {
    if (field && loaded) drawMatch(ctx, sprite, field, time, special ? 'six' : sequence[index], special);
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    const idle = !special && (time < 1 || time > 4.92);
    if (now - last < (idle ? 40 : 15)) return;
    time += Math.min(.08, (now - last) / 1000);
    last = now;
    if (time >= (special ? 3.5 : period)) {
      if (!special) index = (index + 1) % sequence.length;
      time = 0;
      special = false;
    }
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!loaded || !visible || document.hidden || document.querySelector('dialog[open]')) return;
    draw();
    if (!paused) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio, 2);
    const width = pitch.clientWidth;
    field = {
      width, height: pitch.clientHeight,
      seat: pitch.querySelector('h1 svg').getBoundingClientRect().top - pitch.getBoundingClientRect().top,
      scale: Math.max(.72, Math.min(width / 610, 1.1)),
    };
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 36 * dpr, 160 * dpr);
    draw();
  }
  function pause(value) {
    paused = value;
    setPaused(value);
    sync();
  }
  const preference = () => pause(motion.matches);
  const size = new ResizeObserver(resize);
  const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const dialogs = new MutationObserver(sync);
  size.observe(pitch);
  view.observe(pitch);
  dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  motion.addEventListener('change', preference);
  document.addEventListener('visibilitychange', sync);
  sprite.onload = () => { loaded = true; ready(true); resize(); sync(); };
  sprite.src = '/crease.webp';

  return {
    six() {
      special = true;
      time = 0;
      announce('Six runs!');
      if (paused) time = 1.78;
      sync();
    },
    toggle() { pause(!paused); },
    destroy() {
      cancelAnimationFrame(frame);
      sprite.onload = null;
      size.disconnect();
      view.disconnect();
      dialogs.disconnect();
      motion.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', sync);
    },
  };
}
