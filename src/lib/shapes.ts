import { rng } from '../data/world';

const f = (n: number) => Math.round(n * 100) / 100;

/** A strip of grass blades standing on y, from x0 to x1. */
export function grass(x0: number, x1: number, y: number, h: number, seed = 1, density = 1): string {
  const r = rng(seed);
  let d = '';
  let x = x0;
  while (x < x1) {
    const bh = h * (0.35 + r() * 0.65);
    const lean = (r() - 0.45) * bh * 0.7;
    const w = 0.35 + r() * 0.5;
    d += `M${f(x)} ${f(y)}Q${f(x + lean * 0.4)} ${f(y - bh * 0.6)} ${f(x + lean)} ${f(y - bh)}Q${f(x + w + lean * 0.3)} ${f(y - bh * 0.5)} ${f(x + w)} ${f(y)}Z`;
    x += (0.4 + r() * 1.1) / density;
  }
  return d;
}

export interface Stroke {
  d: string;
  w: number;
}

/** A bare, crooked tree drawn as strokes. */
export function tree(x: number, y: number, h: number, seed = 3, lean = 0): Stroke[] {
  const r = rng(seed);
  const out: Stroke[] = [];
  const grow = (x0: number, y0: number, len: number, ang: number, w: number, depth: number) => {
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 - Math.sin(ang) * len;
    const mx = (x0 + x1) / 2 + (r() - 0.5) * len * 0.25;
    const my = (y0 + y1) / 2 + (r() - 0.5) * len * 0.15;
    out.push({ d: `M${f(x0)} ${f(y0)}Q${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}`, w: f(w) });
    if (depth <= 0) return;
    const n = depth > 2 ? 2 : 2 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) {
      const a = ang + (r() - 0.5) * 1.6;
      grow(x1, y1, len * (0.55 + r() * 0.2), a, w * 0.62, depth - 1);
    }
  };
  grow(x, y, h * 0.42, Math.PI / 2 + lean, h * 0.06, 4);
  return out;
}

/** Gear outline path centred on cx,cy. */
export function gear(cx: number, cy: number, r: number, teeth = 10, hole = 0.3): string {
  const ro = r;
  const ri = r * 0.8;
  let d = '';
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [ri, a],
      [ro, a + step * 0.15],
      [ro, a + step * 0.45],
      [ri, a + step * 0.6],
    ];
    for (const [rad, ang] of pts) {
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      d += `${d ? 'L' : 'M'}${f(px)} ${f(py)}`;
    }
  }
  d += 'Z';
  const h = r * hole;
  d += `M${f(cx + h)} ${f(cy)}A${f(h)} ${f(h)} 0 1 0 ${f(cx - h)} ${f(cy)}A${f(h)} ${f(h)} 0 1 0 ${f(cx + h)} ${f(cy)}Z`;
  return d;
}

/** Irregular rock / mound. */
export function rock(x: number, y: number, w: number, h: number, seed = 5): string {
  const r = rng(seed);
  const n = 9;
  let d = `M${f(x)} ${f(y)}`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const px = x + t * w;
    const py = y - Math.sin(t * Math.PI) * h * (0.75 + r() * 0.35);
    d += `L${f(px)} ${f(py)}`;
  }
  d += `L${f(x + w)} ${f(y)}Z`;
  return d;
}

/** Hanging chain as a sequence of small links. */
export function chain(x: number, y0: number, y1: number): string {
  let d = '';
  for (let y = y0; y < y1; y += 1.6) {
    d += `M${f(x - 0.35)} ${f(y)}h0.7v1.3h-0.7Z`;
  }
  return d;
}

/** Ground fill with a slightly uneven top edge from x0 to x1. */
export function groundPath(x0: number, x1: number, y: number, seed = 9, bottom = 100): string {
  const r = rng(seed);
  let d = `M${f(x0)} ${bottom}L${f(x0)} ${f(y)}`;
  for (let x = x0; x <= x1; x += 4) d += `L${f(x)} ${f(y + (r() - 0.5) * 0.9)}`;
  d += `L${f(x1)} ${f(y)}L${f(x1)} ${bottom}Z`;
  return d;
}

/** Window grid for a building: returns rects path. */
export function windows(x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number): string {
  let d = '';
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) d += `M${f(x + i * (w + gx))} ${f(y + j * (h + gy))}h${w}v${h}h${-w}Z`;
  return d;
}
