/**
 * World layout. Units: 1u = 1% of the stage height (the stage is 100u tall).
 * Text does NOT live here: see content.ts. This file only says where things stand.
 */

export const GROUND = 82;

export type RegionKind = 'title' | 'level' | 'boss' | 'final';

export interface Hotspot {
  /** id of an InspectCard in content.ts (or a boss id for the boss story card) */
  card: string;
  /** level-local position of the glowing object, in u */
  x: number;
  y: number;
}

export interface Region {
  id: string;
  kind: RegionKind;
  w: number;
  /** level-local x where the Tester stops (bosses and final only) */
  stop?: number;
  hotspots: Hotspot[];
  /** computed */
  x: number;
}

const defs: Omit<Region, 'x'>[] = [
  { id: 'title', kind: 'title', w: 150, stop: 62, hotspots: [] },
  { id: 'boot', kind: 'level', w: 170, hotspots: [] },
  {
    id: 'screens',
    kind: 'level',
    w: 270,
    hotspots: [
      { card: 'lg-screens', x: 97, y: 37 },
      { card: 'lg-terminal', x: 196, y: 68.5 },
    ],
  },
  { id: 'conveyor', kind: 'level', w: 250, hotspots: [{ card: 'iris-arch', x: 140, y: 50 }] },
  { id: 'signal', kind: 'level', w: 290, hotspots: [{ card: 'baliston-signal', x: 145, y: 74 }] },
  {
    id: 'bridge',
    kind: 'level',
    w: 330,
    hotspots: [
      { card: 'sciensus-machine', x: 55, y: 66 },
      { card: 'sciensus-gates', x: 150, y: 56 },
      { card: 'sciensus-pillar', x: 226, y: 88 },
      { card: 'sciensus-tablet', x: 286, y: 70 },
    ],
  },
  { id: 'b1', kind: 'boss', w: 230, stop: 78, hotspots: [{ card: 'b1', x: 120, y: 89 }] },
  { id: 'b2', kind: 'boss', w: 230, stop: 78, hotspots: [{ card: 'b2', x: 113, y: 88 }] },
  { id: 'b3', kind: 'boss', w: 230, stop: 78, hotspots: [{ card: 'b3', x: 114, y: 76 }] },
  { id: 'b4', kind: 'boss', w: 230, stop: 78, hotspots: [{ card: 'b4', x: 118, y: 59 }] },
  {
    id: 'workshop',
    kind: 'level',
    w: 340,
    hotspots: [
      { card: 'ai-pipeline', x: 110, y: 62 },
      { card: 'ai-orb', x: 310, y: 62 },
    ],
  },
  { id: 'maker', kind: 'level', w: 240, hotspots: [{ card: 'maker-machine', x: 64, y: 45 }] },
  { id: 'arsenal', kind: 'level', w: 360, hotspots: [] },
  { id: 'stones', kind: 'level', w: 320, hotspots: [] },
  {
    id: 'quests',
    kind: 'level',
    w: 250,
    hotspots: [
      { card: 'rag-eval', x: 70, y: 64 },
      { card: 'emp-contract', x: 135, y: 64 },
      { card: 'this-world', x: 200, y: 64 },
    ],
  },
  { id: 'city', kind: 'level', w: 210, hotspots: [] },
  { id: 'final', kind: 'final', w: 230, stop: 96, hotspots: [] },
];

let cursor = 0;
export const regions: Region[] = defs.map((d) => {
  const r = { ...d, x: cursor };
  cursor += d.w;
  return r;
});

export const WORLD_W = cursor;

export const region = (id: string): Region => {
  const r = regions.find((x) => x.id === id);
  if (!r) throw new Error(`unknown region ${id}`);
  return r;
};

/** Seeded RNG so scenery is identical on every build (no layout shift between builds). */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Shared x positions (level-local, u) used by both the art and the text layer. */
export const layout = {
  arsenalX: (i: number) => 22 + i * 56,
  stonesX: [24, 82, 140, 198, 256],
  hutsX: [70, 135, 200],
  makerPlatform: 150,
};
