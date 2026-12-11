import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Sound, readSoundPref } from './sound';
import { startFx } from './fx';

/* ------------------------------------------------------------------ types */
interface RegionData {
  id: string;
  kind: 'title' | 'level' | 'boss' | 'final';
  x: number;
  w: number;
  stop: number | null;
  hud: string;
}
interface WorldData {
  W: number;
  G: number;
  regions: RegionData[];
  totalTests: number;
}
interface Region extends RegionData {
  arts: HTMLElement[];
  ui: HTMLElement | null;
  caps: { el: HTMLElement; anchor: number; center: boolean; fin: [number, number]; w: number; last: number; lastOp: number }[];
  lit: { el: Element; x: number; on: boolean }[];
  hots: HTMLElement[];
  tokens: { el: Element; x: number; got: boolean }[];
  hydrated: boolean;
  culled: boolean;
  midCulled: boolean;
  lp: number;
  step: string;
}
interface Seg {
  s0: number;
  s1: number;
  kind: 'walk' | 'hold';
  x0: number;
  x1: number;
  hold?: { type: 'title' | 'boss' | 'final'; id: string };
}

/* ------------------------------------------------------------ constants */
const SPEED = 1; // scroll px per world px walked
const HOLD_VH = { title: 0.9, boss: 2.4, final: 0.8 }; // dwell length, in screen heights
const WALK_UPS = 72; // keyboard running speed, u per second
const STRIDE = 9; // u per full run cycle
const WALK = [0, 24, 40, 24, 0, -24, -40, -24]; // 8-frame leg cycle (degrees)
const FAST = 55; // u per second above which the Tester leans in and speed lines appear
const SHOULDER = { x: 24, y: 31 }; // front-arm pivot in the Tester's viewBox
const HAND = { x: 27.8, y: 43.6 }; // scanner pivot (the hand)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const q = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;

export function boot() {
  const html = document.documentElement;
  const world: WorldData = JSON.parse(q('#world-data').textContent || '{}');
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* --------------------------------------------------------- elements */
  const track = q('#track');
  const inner = (id: string) => q(`#${id} > .inner`);
  const L = {
    distant: inner('L-distant'),
    mid: inner('L-mid'),
    main: inner('L-main'),
    under: inner('L-under'),
    ui: inner('L-ui'),
    fore: inner('L-fore'),
  };
  const uiLayer = q('#L-ui');
  const tester = q('#tester');
  const legB = q<SVGGElement>('#t-leg-b');
  const legF = q<SVGGElement>('#t-leg-f');
  const armB = q<SVGGElement>('#t-arm-b');
  const armF = q<SVGGElement>('#t-arm-f');
  const lanternG = q<SVGGElement>('#t-lantern');
  const titleEl = q('#title');
  const pctEl = q('#t-pct');
  const hudLevel = q('#hud-level');
  const hudTests = q('#hud-tests');
  const hudBar = q('#hud-bar');
  const hudDefects = q('#hud-defects');
  const hudEgg = q('#hud-egg');
  const hudTokens = q('#hud-tokens');
  const sndBtn = q<HTMLButtonElement>('#snd');

  const regions: Region[] = world.regions.map((r) => {
    const ui = document.getElementById(`lvl-${r.id}`);
    const arts = [...document.querySelectorAll<HTMLElement>(`.art[data-region="${r.id}"]`)];
    return {
      ...r,
      arts,
      ui,
      caps: ui
        ? [...ui.querySelectorAll<HTMLElement>('.cap')].map((el) => ({
            el,
            anchor: Number(el.dataset.anchor || 8),
            center: el.dataset.align === 'center',
            fin: (el.dataset.in || '-8,12').split(',').map(Number) as [number, number],
            w: 0,
            last: NaN,
            lastOp: NaN,
          }))
        : [],
      lit: [],
      tokens: [...document.querySelectorAll<HTMLElement>(`.tokens[data-region="${r.id}"] .tok`)].map((el) => ({
        el,
        x: r.x + Number(el.dataset.tokx || 0),
        got: false,
      })),
      hots: ui ? [...ui.querySelectorAll<HTMLElement>('.hot')] : [],
      hydrated: arts.every((a) => a.hasAttribute('data-hydrated')),
      culled: false,
      midCulled: false,
      lp: -1,
      step: '',
    };
  });
  const regionById = new Map(regions.map((r) => [r.id, r]));
  const bossRegions = regions.filter((r) => r.kind === 'boss');
  const collectLit = (r: Region) => {
    const els = [
      ...r.arts.flatMap((a) => [...a.querySelectorAll('[data-litx]')]),
      ...(r.ui ? [...r.ui.querySelectorAll('[data-litx]')] : []),
    ];
    r.lit = els.map((el) => ({ el, x: r.x + Number((el as HTMLElement).dataset.litx || 0), on: false }));
  };
  const hydrate = (r: Region) => {
    if (r.hydrated) return;
    for (const a of r.arts) {
      const t = a.querySelector('template');
      if (t) {
        a.appendChild(t.content.cloneNode(true));
        t.remove();
      }
      a.setAttribute('data-hydrated', '');
      if (reduced) a.querySelector('svg')?.pauseAnimations();
    }
    r.hydrated = true;
    r.step = ''; // force boss state to be re-applied to the new nodes
    r.lp = -1;
    collectLit(r);
  };
  regions.forEach((r) => r.hydrated && collectLit(r));
  regions.forEach((r) => r.caps.forEach((c) => c.el.style.setProperty('--a', String(c.anchor))));

  /* ------------------------------------------------------- measuring */
  let u = 1;
  let vw = 1;
  let vh = 1;
  let cx = 1;
  let S = 1;
  let segs: Seg[] = [];

  const build = () => {
    segs = [];
    let s = 0;
    const title = regions[0];
    let x = title.x + (title.stop ?? 60);
    const hold = (type: 'title' | 'boss' | 'final', id: string) => {
      const len = HOLD_VH[type] * vh;
      segs.push({ s0: s, s1: s + len, kind: 'hold', x0: x, x1: x, hold: { type, id } });
      s += len;
    };
    const walkTo = (nx: number) => {
      const len = (nx - x) * u * SPEED;
      segs.push({ s0: s, s1: s + len, kind: 'walk', x0: x, x1: nx });
      s += len;
      x = nx;
    };
    hold('title', 'title');
    for (const r of regions) {
      if (r.kind === 'boss' || r.kind === 'final') {
        walkTo(r.x + (r.stop ?? 0));
        hold(r.kind === 'boss' ? 'boss' : 'final', r.id);
      }
    }
    S = s;
  };

  const measure = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    u = vh / 100;
    cx = vw * (vw < 760 ? 0.3 : 0.36);
    html.style.setProperty('--u', `${u}px`);
    html.style.setProperty('--cx', `${cx}px`);
    html.style.setProperty('--worldw', String(world.W));
    build();
    track.style.height = `${Math.ceil(S + vh)}px`;
    for (const r of regions) for (const c of r.caps) c.w = c.el.offsetWidth;
  };

  const at = (s: number) => {
    s = clamp(s, 0, S);
    for (const g of segs) {
      if (s <= g.s1) {
        const t = g.s1 > g.s0 ? (s - g.s0) / (g.s1 - g.s0) : 1;
        return { x: lerp(g.x0, g.x1, t), seg: g, t };
      }
    }
    const g = segs[segs.length - 1];
    return { x: g.x1, seg: g, t: 1 };
  };
  const holdPhase = (id: string, s: number) => {
    const g = segs.find((x) => x.hold?.id === id);
    if (!g) return 0;
    return clamp((s - g.s0) / (g.s1 - g.s0));
  };
  const holdSeg = (id: string) => segs.find((x) => x.hold?.id === id);
  const sForX = (x: number) => {
    for (const g of segs) {
      if (g.kind === 'walk' && x >= g.x0 && x <= g.x1) return g.s0 + ((x - g.x0) / (g.x1 - g.x0)) * (g.s1 - g.s0);
    }
    return x < segs[0].x0 ? 0 : S;
  };

  measure();

  /* ------------------------------------------------- scroll plumbing */
  gsap.registerPlugin(ScrollTrigger);
  const proxy = { s: 0 };
  gsap
    .timeline({
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
    .fromTo(proxy, { s: 0 }, { s: () => S, ease: 'none', duration: 1 });

  let lenis: Lenis | null = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: mobile ? 0.14 : 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollNow = () => (lenis ? lenis.scroll : window.scrollY);
  const scrollToS = (s: number, smoothly = false) => {
    s = clamp(s, 0, S);
    if (lenis) lenis.scrollTo(s, smoothly ? { duration: 2.4, force: true } : { immediate: true, force: true });
    else window.scrollTo(0, s);
  };
  window.scrollTo(0, 0);

  /* ------------------------------------------------------- state */
  let lanternOn = true;
  let ngplus = false;
  try {
    ngplus = sessionStorage.getItem('tt-ngplus') === '1';
  } catch {
    /* ignore */
  }
  if (ngplus) html.classList.add('ngplus');

  const sound = new Sound();
  const setSoundUi = () => {
    sndBtn.textContent = sound.on ? '♪ ON' : '♪ OFF';
    sndBtn.setAttribute('aria-pressed', String(sound.on));
    sndBtn.setAttribute('aria-label', sound.on ? 'Sound on' : 'Sound off');
  };
  // Browsers only allow audio after a gesture: if the stored choice was "on", start on first input.
  if (readSoundPref()) {
    const arm = () => {
      sound.set(true);
      setSoundUi();
      removeEventListener('pointerdown', arm);
      removeEventListener('keydown', arm);
    };
    addEventListener('pointerdown', arm, { once: true });
    addEventListener('keydown', arm, { once: true });
  }
  const toggleSound = () => {
    sound.set(!sound.on);
    setSoundUi();
  };
  sndBtn.addEventListener('click', toggleSound);
  setSoundUi();

  const fx = startFx(q<HTMLCanvasElement>('#fx'), { mobile, still: reduced });

  /* -------------------------------------------------------- render */
  let lastX = NaN;
  let lastS = 0;
  let dist = 0;
  let lastMove = -1;
  let lastT = 0;
  let speed = 0; // u per second, smoothed
  let wasFast = false;
  let tokensGot = 0;
  let tokensShown = -1;
  let facing = 1;
  let lastFrame = -1;
  let lastCam = NaN;
  let hudKey = '';
  let testsKey = -1;
  let defectsShown = -1;
  let lastPose = '';
  let lastMask = '';
  let lastGlow = '';
  let currentRegion: Region = regions[0];
  const rot = (el: SVGGElement, a: number, ox: number, oy: number) =>
    el.setAttribute('transform', `rotate(${a.toFixed(1)} ${ox} ${oy})`);
  const tx = (el: HTMLElement, x: number) => (el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`);

  const render = (time: number) => {
    const s = proxy.s;
    const dir = s >= lastS ? 1 : -1;
    const { x, seg } = at(s);
    const camera = x * u - cx;

    if (camera !== lastCam) {
      tx(L.distant, -camera * 0.25);
      tx(L.mid, -camera * 0.55);
      tx(L.main, -camera);
      tx(L.under, -camera);
      tx(L.ui, -camera);
      tx(L.fore, -camera * 1.35);
      lastCam = camera;
    }

    /* title + begin */
    const titleP = holdPhase('title', s);
    const begun = titleP > 0.12;
    titleEl.style.setProperty('--to', String(1 - smooth(0.06, 0.5, titleP)));
    titleEl.style.setProperty('--tv', titleP > 0.6 ? 'hidden' : 'visible');
    uiLayer.style.opacity = String(smooth(0.3, 0.85, titleP));

    /* walking */
    const dt = Math.max(1 / 240, Math.min(0.25, time - lastT || 1 / 60));
    lastT = time;
    if (!Number.isNaN(lastX)) {
      const dx = x - lastX;
      if (Math.abs(dx) > 0.0005) {
        dist += Math.abs(dx);
        lastMove = time;
        facing = dx < 0 ? -1 : 1;
      }
      speed = lerp(speed, Math.abs(dx) / dt, 0.18);
    }
    lastX = x;
    const fast = speed > FAST && !reduced;
    if (fast !== wasFast) {
      tester.classList.toggle('fast', fast);
      wasFast = fast;
    }
    fx.setSpeed(reduced ? 0 : clamp((speed - FAST * 0.6) / (FAST * 2)), facing);
    const moving = time - lastMove < 0.12;
    const frame = moving ? Math.floor((dist / STRIDE) * 8) % 8 : -1;
    if (frame !== lastFrame && (frame === 2 || frame === 6)) sound.step();

    /* bosses */
    let defects = 0;
    let activeBoss: { r: Region; p: number } | null = null;
    for (const r of bossRegions) {
      const p = holdPhase(r.id, s);
      if (p >= 0.84) defects++;
      if (seg.hold?.id === r.id) activeBoss = { r, p };
      const step =
        p <= 0
          ? 'idle'
          : p < 0.1
            ? 'signed'
            : p < 0.22
              ? 'raise'
              : p < 0.52
                ? 'reveal'
                : p < 0.64
                  ? 'tag'
                  : p < 0.84
                    ? 'fix'
                    : p < 1
                      ? 'pass'
                      : 'done';
      const key = `${step}|${p.toFixed(3)}`;
      if (key !== r.step) {
        const prev = r.step.split('|')[0];
        if (prev && prev !== step && dir > 0) {
          if (step === 'tag') sound.thud();
          if (step === 'pass') sound.chime();
        }
        r.step = key;
        const fix = smooth(0.64, 0.84, p);
        const lift = smooth(0.84, 0.97, p);
        for (const el of [...r.arts, r.ui]) {
          if (!el) continue;
          if (el.dataset.step !== step) el.dataset.step = step;
          el.style.setProperty('--p', p.toFixed(3));
          el.style.setProperty('--fix', fix.toFixed(3));
          el.style.setProperty('--lift', lift.toFixed(3));
        }
        if (r.id === 'b2') {
          const day = r.arts.map((a) => a.querySelector('[data-day]')).find(Boolean);
          if (day) day.textContent = `DAY ${1 + Math.floor(p * 4)}`;
        }
      }
    }

    /* lantern: idle glow, raise, reveal */
    const bp = activeBoss?.p ?? 0;
    const raise = activeBoss ? smooth(0.1, 0.22, bp) * (1 - smooth(0.9, 1, bp)) : 0;
    const reveal = activeBoss ? smooth(0.22, 0.52, bp) * (1 - smooth(0.86, 0.98, bp)) : 0;
    const lit = begun && (lanternOn || reveal > 0 || ngplus);
    const finalP = holdPhase('final', s);
    const rest = finalP > 0.2;

    const legA = frame >= 0 ? WALK[frame] : 0;
    const armA = rest ? 0 : -112 * raise + (frame >= 0 ? legA * 0.25 : 0);
    const pose = `${frame}|${armA.toFixed(1)}|${facing}|${lit}|${rest}|${moving}`;
    if (pose !== lastPose) {
      rot(legF, legA, 22, 50);
      rot(legB, -legA, 18, 50);
      rot(armB, frame >= 0 ? -legA * 0.7 : 0, 16.5, 31);
      rot(armF, armA, SHOULDER.x, SHOULDER.y);
      rot(lanternG, -armA, HAND.x, HAND.y);
      tester.classList.toggle('flip', facing < 0);
      tester.classList.toggle('idle', !moving);
      tester.classList.toggle('run', moving);
      tester.classList.toggle('dark', !lit);
      tester.classList.toggle('rest', rest);
      lastPose = pose;
    }
    lastFrame = frame;

    // scanner position on screen (Tester is 10u × 20u, viewBox 40 × 80 → 0.25u per unit)
    const k = 0.25 * u;
    const a = (armA * Math.PI) / 180;
    const ox = HAND.x - SHOULDER.x;
    const oy = HAND.y - SHOULDER.y;
    const hx = SHOULDER.x + ox * Math.cos(a) - oy * Math.sin(a);
    const hy = SHOULDER.y + ox * Math.sin(a) + oy * Math.cos(a);
    let lxv = rest ? 34 : hx;
    const lyv = rest ? 77 : hy + 6;
    if (facing < 0) lxv = 40 - lxv;
    const lgx = cx - 5 * u + lxv * k;
    const lgy = 62 * u + lyv * k;

    const idleR = lit ? 11 * u : 0;
    const R = lerp(idleR, 46 * u, reveal);
    const rx = lerp(lgx, cx + 32 * u, reveal);
    const ry = lerp(lgy + u, 66 * u, reveal);
    const mask = `${R.toFixed(0)}|${rx.toFixed(0)}|${ry.toFixed(0)}`;
    if (mask !== lastMask) {
      html.style.setProperty('--r', `${R.toFixed(1)}px`);
      html.style.setProperty('--rx', `${rx.toFixed(1)}px`);
      html.style.setProperty('--ry', `${ry.toFixed(1)}px`);
      html.style.setProperty('--ro', reveal.toFixed(2));
      lastMask = mask;
    }
    const glow = `${lgx.toFixed(0)}|${lgy.toFixed(0)}|${lit}|${reveal.toFixed(2)}`;
    if (glow !== lastGlow) {
      html.style.setProperty('--lgx', `${lgx.toFixed(1)}px`);
      html.style.setProperty('--lgy', `${lgy.toFixed(1)}px`);
      html.style.setProperty('--lgo', lit ? '1' : '0');
      const ang = Math.atan2(ry - lgy, rx - lgx);
      const len = Math.hypot(rx - lgx, ry - lgy) + R * 0.7;
      html.style.setProperty('--ca', `${((ang * 180) / Math.PI).toFixed(1)}deg`);
      html.style.setProperty('--cl', `${len.toFixed(0)}px`);
      html.style.setProperty('--co', (reveal * 0.9).toFixed(2));
      lastGlow = glow;
    }

    /* regions: hydrate, cull, local progress, lit items, captions */
    const viewL = camera / u;
    const viewW = vw / u;
    for (const r of regions) {
      if (!r.hydrated && r.x < viewL + viewW * 3.5 && r.x + r.w > viewL - viewW * 2) hydrate(r);
      const vis = r.x < viewL + viewW + 40 && r.x + r.w > viewL - 40;
      // the mid layer moves at 0.55×, so its art is on screen over a different range
      const midL = (r.x + r.w / 2) * 0.55 * u + cx * 0.45 - (r.w * u) / 2 - camera * 0.55;
      const midVis = midL < vw + 40 && midL + r.w * u > -40;
      if (vis === r.culled || midVis === r.midCulled) {
        r.culled = !vis;
        r.midCulled = !midVis;
        for (const el of r.arts) {
          const show = el.classList.contains('art-mid') ? midVis : vis;
          if (el.classList.contains('culled') !== !show) {
            el.classList.toggle('culled', !show);
            const svg = el.querySelector('svg');
            if (svg && !reduced) {
              if (show) svg.unpauseAnimations();
              else svg.pauseAnimations();
            }
          }
        }
      }
      if (!vis) continue;
      if (x >= r.x && x < r.x + r.w) currentRegion = r;
      const lp = clamp((x - r.x) / r.w);
      if (Math.abs(lp - r.lp) > 0.001) {
        r.lp = lp;
        for (const el of r.arts) el.style.setProperty('--lp', lp.toFixed(3));
        r.ui?.style.setProperty('--lp', lp.toFixed(3));
      }
      for (const it of r.lit) {
        const on = x >= it.x - 26;
        if (on !== it.on) {
          it.on = on;
          it.el.classList.toggle('on', on);
        }
      }
      for (const t of r.tokens) {
        const got = x >= t.x - 1.5;
        if (got !== t.got) {
          t.got = got;
          t.el.classList.toggle('got', got);
          tokensGot += got ? 1 : -1;
          if (got && dir > 0) sound.blip();
        }
      }
      for (const c of r.caps) {
        const natural = (r.x + c.anchor) * u - camera;
        let sx: number;
        if (c.center) sx = Math.max(natural, (vw - c.w) / 2);
        else {
          sx = Math.max(natural, Math.max(vw * 0.06, 20));
          sx = Math.min(sx, (r.x + r.w) * u - camera - c.w - 4 * u);
        }
        const off = sx - natural;
        if (!(Math.abs(off - c.last) <= 0.3)) {
          c.el.style.transform = `translate3d(${off.toFixed(1)}px,0,0)`;
          c.last = off;
        }
        // one caption at a time: fade in as the Tester enters, fade out as it is pushed away
        const op = Math.min(clamp((sx + c.w * 0.6) / (c.w * 0.6)), smooth(c.fin[0], c.fin[1], x - r.x));
        if (!(Math.abs(op - c.lastOp) <= 0.01)) {
          c.el.style.setProperty('--cop', op.toFixed(2));
          c.el.classList.toggle('faded', op < 0.05);
          c.lastOp = op;
        }
      }
      for (const h of r.hots) {
        const near = Math.abs(Number(h.dataset.wx) - x) < 16;
        if (near !== h.classList.contains('near')) h.classList.toggle('near', near);
      }
    }

    /* HUD */
    const label = begun ? currentRegion.hud : 'TITLE';
    if (label !== hudKey) {
      hudLevel.textContent = label;
      hudKey = label;
      html.dataset.region = currentRegion.id;
      hudEgg.classList.toggle('show', currentRegion.id === 'maker');
      tester.classList.toggle('pulse', currentRegion.id === 'signal');
    }
    const prog = S > 0 ? s / S : 0;
    const tests = finalP > 0.3 ? world.totalTests : Math.min(world.totalTests - 1, Math.floor(prog * world.totalTests));
    if (tests !== testsKey) {
      hudTests.textContent = `TESTS ${tests}/${world.totalTests} PASSED`;
      hudBar.style.setProperty('--tp', prog.toFixed(3));
      testsKey = tests;
    } else hudBar.style.setProperty('--tp', prog.toFixed(3));
    if (defects !== defectsShown) {
      if (defects > defectsShown && defectsShown >= 0) {
        hudDefects.classList.remove('bump');
        void hudDefects.offsetWidth;
        hudDefects.classList.add('bump');
      }
      hudDefects.textContent = `DEFECTS CAUGHT: ${defects}`;
      defectsShown = defects;
    }

    if (tokensGot !== tokensShown) {
      hudTokens.textContent = `✓ ${String(Math.max(0, tokensGot)).padStart(3, '0')}`;
      tokensShown = tokensGot;
    }

    /* confetti at the end */
    const fr = regionById.get('final')!;
    fx.setParty(smooth(0.15, 0.45, (x - fr.x) / fr.w));

    tester.dataset.x = x.toFixed(1);
    lastS = s;
  };

  /* -------------------------------------------------------- keyboard */
  const held = { f: false, b: false };
  let lastTick = performance.now();
  const anyDialogOpen = () => !!document.querySelector('dialog[open]');

  gsap.ticker.add(() => {
    const now = performance.now();
    const dt = Math.min(0.25, (now - lastTick) / 1000); // real time, so slow frames don't slow the walk
    lastTick = now;
    const d = (held.f ? 1 : 0) - (held.b ? 1 : 0);
    if (d !== 0 && !anyDialogOpen()) scrollToS(scrollNow() + d * WALK_UPS * u * SPEED * dt);
    render(now / 1000);
  });

  const jump = () => {
    sound.jump();
    tester.classList.remove('jump');
    void tester.offsetWidth;
    tester.classList.add('jump');
  };
  tester.addEventListener('animationend', (e) => {
    if ((e as AnimationEvent).animationName === 'jump') tester.classList.remove('jump');
  });

  const inspectNearest = () => {
    const x = Number(tester.dataset.x);
    let best: HTMLElement | null = null;
    let bd = Infinity;
    for (const r of regions)
      for (const h of r.hots) {
        const d = Math.abs(Number(h.dataset.wx) - x);
        if (d < bd) {
          bd = d;
          best = h;
        }
      }
    if (best && bd < (vw / u) * 0.6) best.click();
  };

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || anyDialogOpen()) return;
    const t = e.target as HTMLElement;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    const onControl = /^(BUTTON|A|SUMMARY)$/.test(t.tagName);
    switch (e.key) {
      case 'ArrowRight':
      case 'd':
      case 'D':
        held.f = true;
        e.preventDefault();
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        held.b = true;
        e.preventDefault();
        break;
      case ' ':
        if (onControl) return;
        e.preventDefault();
        jump();
        break;
      case 'l':
      case 'L':
        lanternOn = !lanternOn;
        break;
      case 'm':
      case 'M':
        toggleSound();
        break;
      case 'e':
      case 'E':
        inspectNearest();
        break;
    }
  });
  addEventListener('keyup', (e) => {
    if (['ArrowRight', 'd', 'D'].includes(e.key)) held.f = false;
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) held.b = false;
  });
  addEventListener('blur', () => (held.f = held.b = false));

  /* --------------------------------------- keyboard focus → camera */
  // A click focuses what it hits: that must not move the camera. Keyboard focus should.
  let pointerAt = 0;
  let pointerTarget: Node | null = null;
  let restoring = false;
  addEventListener(
    'pointerdown',
    (e) => {
      pointerAt = performance.now();
      pointerTarget = e.target as Node;
    },
    true,
  );
  q('#L-ui').addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    if (restoring || (performance.now() - pointerAt < 600 && pointerTarget && el.contains(pointerTarget))) return;
    const sec = el.closest<HTMLElement>('.lvl-ui');
    if (!sec) return;
    const r = regionById.get(sec.dataset.region || '');
    if (!r) return;
    if (r.kind === 'boss' || r.kind === 'final') {
      const g = holdSeg(r.id);
      if (g) scrollToS(r.kind === 'boss' ? g.s1 - 2 : g.s1);
      return;
    }
    let wx = r.x + 40;
    if (el.dataset.wx) wx = Number(el.dataset.wx);
    // put the focused thing a little right of centre
    scrollToS(sForX(wx - (vw * 0.55 - cx) / u));
  });

  /* ---------------------------------------------------------- cards */
  let opener: HTMLElement | null = null;
  document.querySelectorAll<HTMLButtonElement>('.hot').forEach((btn) =>
    btn.addEventListener('click', () => {
      const d = document.getElementById(`card-${btn.dataset.card}`) as HTMLDialogElement | null;
      if (!d) return;
      opener = btn;
      held.f = held.b = false;
      d.showModal();
      lenis?.stop();
    }),
  );
  document.querySelectorAll<HTMLDialogElement>('dialog.card').forEach((d) => {
    d.addEventListener('close', () => {
      lenis?.start();
      // give focus back to the object, unless the visitor has already moved on
      const a = document.activeElement;
      if (opener && (!a || a === document.body || d.contains(a))) {
        restoring = true;
        opener.focus({ preventScroll: true });
        restoring = false;
      }
    });
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const b = d.getBoundingClientRect();
      const { clientX: X, clientY: Y } = e as MouseEvent;
      if (X < b.left || X > b.right || Y < b.top || Y > b.bottom) d.close();
    });
  });

  /* --------------------------------------------- CONTINUE? / NEW GAME+ */
  const restart = (plus: boolean) => {
    ngplus = plus;
    html.classList.toggle('ngplus', plus);
    try {
      sessionStorage.setItem('tt-ngplus', plus ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (plus) lanternOn = true;
    (document.activeElement as HTMLElement | null)?.blur();
    scrollToS(0, !reduced);
  };
  q('#btn-continue').addEventListener('click', () => restart(false));
  q('#btn-ngplus').addEventListener('click', () => restart(true));

  /* --------------------------------------------------------- resize */
  let rt = 0;
  let lastW = vw;
  let lastH = vh;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // ignore the mobile URL bar sliding in and out
      if (w === lastW && Math.abs(h - lastH) / lastH < 0.15) return;
      lastW = w;
      lastH = h;
      const ratio = S > 0 ? proxy.s / S : 0;
      measure();
      lastCam = NaN;
      lastMask = lastGlow = lastPose = '';
      regions.forEach((r) => r.caps.forEach((c) => (c.last = c.lastOp = NaN)));
      ScrollTrigger.refresh();
      scrollToS(ratio * S);
    }, 150);
  });

  /* ------------------------------------------------ real preloading */
  const tasks: Promise<unknown>[] = [];
  const fonts = ['400 1em "Press Start 2P"', '400 1em "Lilita One"', '700 1em "Nunito"', '800 1em "Nunito"'];
  if (document.fonts) for (const f of fonts) tasks.push(document.fonts.load(f));
  for (const src of ['/tiles/hills.svg', '/tiles/ground-grass.svg', '/tiles/earth.svg', '/tiles/fore-grass.svg', '/tiles/fore-top.svg', '/tiles/under.svg']) {
    tasks.push(
      new Promise<void>((res) => {
        const img = new Image();
        img.onload = img.onerror = () => res();
        img.src = src;
      }),
    );
  }
  tasks.push(
    new Promise<void>((res) =>
      document.readyState === 'complete' ? res() : addEventListener('load', () => res(), { once: true }),
    ),
  );
  // the first levels' art is inline; wait until it has been painted
  tasks.push(new Promise<void>((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))));

  let done = 0;
  let shown = 0;
  let lastCount = performance.now();
  const total = tasks.length;
  const settle = (p: Promise<unknown>) =>
    Promise.race([p, new Promise((r) => setTimeout(r, 8000))])
      .catch(() => undefined)
      .then(() => done++);
  tasks.forEach(settle);
  const counter = () => {
    const target = Math.round((done / total) * 100);
    const t = performance.now();
    if (shown < target) shown = Math.min(target, shown + Math.max(1, (t - lastCount) * (reduced ? 1 : 0.25)));
    lastCount = t;
    pctEl.textContent = `${Math.round(shown)}%`;
    if (shown >= 100) {
      html.classList.remove('is-loading');
      html.classList.add('is-ready');
      html.dataset.ready = 'true';
      gsap.ticker.remove(counter);
    }
  };
  gsap.ticker.add(counter);

  // test / debugging hook: read-only snapshot of the story position
  (window as unknown as { __tester: () => object }).__tester = () => ({
    x: Number(tester.dataset.x),
    s: proxy.s,
    S,
    region: currentRegion.id,
    holds: Object.fromEntries(segs.filter((g) => g.hold).map((g) => [g.hold!.id, [g.s0, g.s1]])),
  });
}
