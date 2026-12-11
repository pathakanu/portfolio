// Generates the repeating background tiles in public/tiles. Seeded: same output every run.
// Style: bright, original 16-bit platformer (sky, clouds, rolling hills, striped earth).
// Run: node scripts/tiles.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const out = new URL('../public/tiles/', import.meta.url);
mkdirSync(out, { recursive: true });

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const f = (n) => Math.round(n * 100) / 100;
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">${body}</svg>\n`;

/** A puffy cloud made of overlapping circles, with a shaded underside. */
const cloud = (x, y, s) => {
  const puffs = [
    [0, 0, 3.2],
    [3.6, -1.6, 3.8],
    [7.6, -0.4, 3.4],
    [10.6, 0.6, 2.6],
    [-3, 0.8, 2.4],
  ];
  const c = (fill, dy) =>
    puffs.map(([dx, py, r]) => `<circle cx="${f(x + dx * s)}" cy="${f(y + py * s + dy)}" r="${f(r * s)}" fill="${fill}"/>`).join('');
  return c('#b9dcff', 0.7 * s) + c('#ffffff', 0) + `<rect x="${f(x - 5.4 * s)}" y="${f(y + 0.8 * s)}" width="${f(18.8 * s)}" height="${f(2.6 * s)}" rx="${f(1.3 * s)}" fill="#ffffff"/>`;
};

/* distant layer: clouds, far mountains, sea, rolling hills with round trees. 320×100, seamless */
{
  const r = rng(7);
  const W = 320;
  const ridge = (base, amp, step, seed, waves = 2) => {
    const q = rng(seed);
    const pts = [];
    for (let x = 0; x <= W; x += step) pts.push([x, base - Math.sin((x / W) * Math.PI * 2 * waves) * amp * 0.6 - q() * amp * 0.4]);
    pts[pts.length - 1][1] = pts[0][1];
    // smooth curve through the points
    let d = `M0 100L0 ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      d += `Q${f(x0)} ${f(y0)} ${f((x0 + x1) / 2)} ${f((y0 + y1) / 2)}`;
    }
    return d + `L${W} ${f(pts[0][1])}L${W} 100Z`;
  };

  let body = '';
  // clouds (each drawn twice across the seam so the tile wraps)
  for (const [x, y, s] of [
    [24, 14, 1.1],
    [96, 24, 0.8],
    [150, 10, 1.3],
    [218, 20, 0.9],
    [286, 13, 1],
  ])
    body += cloud(x, y, s) + (x > W - 30 ? cloud(x - W, y, s) : '');

  // far mountains: soft lavender peaks with snowy caps
  let peaks = '';
  let caps = '';
  for (let x = -20; x < W + 20; x += 46) {
    const h = 18 + r() * 12;
    const px = x + 23;
    peaks += `M${f(x)} 68L${f(px)} ${f(68 - h)}L${f(x + 46)} 68Z`;
    caps += `M${f(px - h * 0.22)} ${f(68 - h * 0.78)}L${f(px)} ${f(68 - h)}L${f(px + h * 0.22)} ${f(68 - h * 0.78)}L${f(px + h * 0.08)} ${f(68 - h * 0.72)}L${f(px - h * 0.06)} ${f(68 - h * 0.8)}Z`;
  }
  body += `<path fill="#9aa8f2" d="${peaks}"/><path fill="#eef2ff" d="${caps}"/>`;

  // sea with sparkle lines
  body += `<rect x="0" y="64" width="${W}" height="10" fill="#3f9cf0"/>`;
  let glints = '';
  for (let i = 0; i < 28; i++) glints += `M${f(r() * W)} ${f(65.5 + r() * 7)}h${f(2 + r() * 6)}`;
  body += `<path d="${glints}" stroke="#d6f0ff" stroke-width=".5" stroke-linecap="round"/>`;

  // back hills, then front hills with stripes
  body += `<path fill="#2e9e4f" d="${ridge(70, 7, 10, 3, 3)}"/>`;
  // round trees on the back hills
  let trees = '';
  for (let i = 0; i < 18; i++) {
    const x = 8 + r() * (W - 16);
    const y = 70 + r() * 2;
    const s = 1.6 + r() * 1.4;
    trees += `<rect x="${f(x - 0.35)}" y="${f(y - s * 2)}" width=".7" height="${f(s * 2)}" fill="#6b3d1e"/><circle cx="${f(x)}" cy="${f(y - s * 2.2)}" r="${f(s)}" fill="#1f7f3d"/><circle cx="${f(x - s * 0.3)}" cy="${f(y - s * 2.5)}" r="${f(s * 0.45)}" fill="#3dbb5f"/>`;
  }
  body += trees;
  const front = ridge(76, 5, 8, 5, 4);
  body += `<path fill="#46c463" d="${front}"/>`;
  body += `<clipPath id="fh"><path d="${front}"/></clipPath><g clip-path="url(#fh)" fill="#3bb257">`;
  for (let y = 78; y < 100; y += 4) body += `<rect x="0" y="${y}" width="${W}" height="1.6"/>`;
  body += `</g>`;

  writeFileSync(new URL('hills.svg', out), svg(W, 100, body));
}

/* foreground grass: bright tufts and small flowers, 260×12 */
{
  const r = rng(11);
  let d = '';
  let dark = '';
  let flowers = '';
  const clumps = [12, 58, 71, 130, 176, 214, 244];
  for (const c of clumps) {
    const n = 8 + Math.floor(r() * 10);
    for (let i = 0; i < n; i++) {
      const x = c + (r() - 0.5) * 12;
      const h = 3 + r() * 7;
      const lean = (r() - 0.5) * h * 0.6;
      const blade = `M${f(x)} 12Q${f(x + lean * 0.4)} ${f(12 - h * 0.6)} ${f(x + lean)} ${f(12 - h)}Q${f(x + 1 + lean * 0.3)} ${f(12 - h * 0.5)} ${f(x + 1.6)} 12Z`;
      if (i % 3 === 0) dark += blade;
      else d += blade;
    }
    // a flower or two per clump
    for (let k = 0; k < 2; k++) {
      const x = c + (r() - 0.5) * 10;
      const h = 6 + r() * 4;
      const col = ['#ff5fa2', '#ffd23f', '#ffffff', '#ff8a3d'][Math.floor(r() * 4)];
      flowers += `<path d="M${f(x)} 12V${f(12 - h)}" stroke="#1f8f3f" stroke-width=".5"/>`;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        flowers += `<circle cx="${f(x + Math.cos(a) * 1)}" cy="${f(12 - h + Math.sin(a) * 1)}" r=".8" fill="${col}"/>`;
      }
      flowers += `<circle cx="${f(x)}" cy="${f(12 - h)}" r=".55" fill="#7a3b00"/>`;
    }
  }
  writeFileSync(
    new URL('fore-grass.svg', out),
    svg(260, 12, `<path fill="#1f8f3f" d="${dark}"/><path fill="#4fd36e" d="${d}"/>${flowers}`),
  );
}

/* foreground top: hanging leafy vines, 760×34 */
{
  const r = rng(19);
  let body = '';
  const vine = (x, len) => {
    let d = `M${x} -1`;
    let leaves = '';
    for (let y = 0; y < len; y += 2.4) {
      const sx = x + Math.sin(y * 0.4) * 1.2;
      d += `L${f(sx)} ${f(y)}`;
      const side = (y / 2.4) % 2 ? 1 : -1;
      leaves += `<ellipse cx="${f(sx + side * 1.4)}" cy="${f(y + 0.6)}" rx="1.6" ry=".8" transform="rotate(${side * 30} ${f(sx + side * 1.4)} ${f(y + 0.6)})" fill="${r() < 0.5 ? '#2fb457' : '#1f8f3f'}"/>`;
    }
    return `<path d="${d}" fill="none" stroke="#1a6e33" stroke-width=".7"/>` + leaves;
  };
  // a leafy canopy edge with vines
  let canopy = 'M0 -1';
  for (let x = 0; x <= 200; x += 8) canopy += `Q${x + 4} ${f(5 + r() * 4)} ${x + 8} ${f(2 + r() * 2)}`;
  canopy += 'L208 -1Z';
  body += `<path d="${canopy}" fill="#1f8f3f"/>`;
  body += vine(40, 18) + vine(96, 26) + vine(150, 14) + vine(520, 22);
  writeFileSync(new URL('fore-top.svg', out), svg(760, 34, body));
}

/* the hidden layer: a blueprint grid with circuit traces, 60×18 */
{
  let body = `<rect width="60" height="18" fill="#0c2a63"/>`;
  let grid = '';
  for (let x = 0; x <= 60; x += 3) grid += `M${x} 0V18`;
  for (let y = 0; y <= 18; y += 3) grid += `M0 ${y}H60`;
  body += `<path d="${grid}" stroke="#1b4c9e" stroke-width=".15"/>`;
  body +=
    `<path d="M0 4H14L17 7H30M30 7V12H44L47 9H60M8 18V13H20M38 0V4H52" fill="none" stroke="#38b6ff" stroke-width=".35"/>` +
    `<g fill="#9ee7ff"><circle cx="30" cy="7" r=".7"/><circle cx="20" cy="13" r=".7"/><circle cx="38" cy="4" r=".7"/><circle cx="47" cy="9" r=".7"/></g>` +
    `<rect x="22" y="9.5" width="5" height="3.5" rx=".4" fill="#123d85" stroke="#38b6ff" stroke-width=".25"/>`;
  writeFileSync(new URL('under.svg', out), svg(60, 18, body));
}

/* the grass lip along the top edge of the ground, 120×4 (scalloped, sits on y=4) */
{
  let d = 'M0 4V1.6';
  let hi = '';
  for (let x = 0; x < 120; x += 4) {
    d += `Q${x + 2} 4.4 ${x + 4} 1.6`;
    hi += `M${x + 0.6} 1.9Q${x + 2} 2.9 ${x + 3.4} 1.9`;
  }
  d += 'V4Z';
  writeFileSync(
    new URL('ground-grass.svg', out),
    svg(120, 4, `<rect y="0" width="120" height="2.2" fill="#3fd468"/><path fill="#26a64b" d="${d}"/><path d="${hi}" fill="none" stroke="#8cf5a4" stroke-width=".35"/><rect y="0" width="120" height=".5" fill="#8cf5a4"/>`),
  );
}

/* the earth under the grass: warm striped soil with pebbles, 24×18 */
{
  const r = rng(29);
  let body = `<rect width="24" height="18" fill="#c4672e"/>`;
  body += `<rect y="6" width="24" height="6" fill="#a9521f"/><rect y="15" width="24" height="3" fill="#a9521f"/>`;
  for (let i = 0; i < 10; i++) {
    const x = r() * 22 + 1;
    const y = r() * 16 + 1;
    const rr = 0.4 + r() * 0.5;
    body += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr * 1.4)}" ry="${f(rr)}" fill="${y > 6 && y < 12 ? '#8a3f14' : '#e08a4a'}"/>`;
  }
  writeFileSync(new URL('earth.svg', out), svg(24, 18, body));
}

console.log('tiles written');
