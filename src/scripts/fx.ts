/**
 * The one canvas: speed lines when the Tester runs fast, and confetti at the finish.
 * Draws nothing (and costs almost nothing) while the Tester is slow and the party is off.
 */
export interface Fx {
  /** 0..1 how fast the Tester is going; dir is 1 (right) or -1 (left). */
  setSpeed(amount: number, dir: number): void;
  /** 0..1 how much confetti falls. */
  setParty(amount: number): void;
  stop(): void;
}

const COLORS = ['#ffd23f', '#ff5a1f', '#3fd468', '#38b6ff', '#ff5fa2', '#ffffff'];

export function startFx(canvas: HTMLCanvasElement, opts: { mobile: boolean; still: boolean }): Fx {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx || opts.still) return { setSpeed() {}, setParty() {}, stop() {} };

  let w = 0;
  let h = 0;
  let speed = 0;
  let dir = 1;
  let party = 0;
  let raf = 0;
  let last = 0;
  let dirty = true;

  const lines = Array.from({ length: opts.mobile ? 10 : 18 }, () => ({
    x: Math.random(),
    y: 0.08 + Math.random() * 0.8,
    len: 0.08 + Math.random() * 0.18,
    v: 1.4 + Math.random() * 1.6,
  }));
  const bits = Array.from({ length: opts.mobile ? 40 : 90 }, () => ({
    x: Math.random(),
    y: -Math.random(),
    v: 0.08 + Math.random() * 0.12,
    sway: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI,
    c: COLORS[Math.floor(Math.random() * COLORS.length)],
  }));

  const resize = () => {
    w = canvas.width = Math.ceil(window.innerWidth);
    h = canvas.height = Math.ceil(window.innerHeight);
    dirty = true;
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (speed < 0.02 && party < 0.02) {
      if (dirty) ctx.clearRect(0, 0, w, h);
      dirty = false;
      return;
    }
    dirty = true;
    ctx.clearRect(0, 0, w, h);

    if (speed >= 0.02) {
      ctx.lineCap = 'round';
      for (const l of lines) {
        l.x -= l.v * dt * dir * (0.6 + speed * 1.6);
        if (l.x < -0.3) l.x = 1.1;
        if (l.x > 1.3) l.x = -0.1;
        const x = l.x * w;
        const y = l.y * h;
        const len = l.len * w * (0.4 + speed);
        ctx.strokeStyle = `rgba(255,255,255,${0.55 * speed})`;
        ctx.lineWidth = 2 + speed * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len * dir, y);
        ctx.stroke();
      }
    }

    if (party >= 0.02) {
      const n = Math.round(bits.length * party);
      for (let i = 0; i < n; i++) {
        const b = bits[i];
        b.y += b.v * dt;
        b.sway += dt * 3;
        b.rot += dt * 5;
        if (b.y > 1.05) {
          b.y = -0.05;
          b.x = Math.random();
        }
        const x = (b.x + Math.sin(b.sway) * 0.01) * w;
        const y = b.y * h;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(b.rot);
        ctx.scale(1, Math.cos(b.rot * 1.3));
        ctx.fillStyle = b.c;
        ctx.fillRect(-4, -2.5, 8, 5);
        ctx.restore();
      }
    }
  };

  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (document.hidden) return;
    draw(t);
  };
  raf = requestAnimationFrame(loop);

  return {
    setSpeed(a: number, d: number) {
      speed = Math.max(0, Math.min(1, a));
      dir = d < 0 ? -1 : 1;
    },
    setParty(a: number) {
      party = Math.max(0, Math.min(1, a));
    },
    stop() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    },
  };
}
