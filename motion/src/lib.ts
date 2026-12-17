import { Easing, interpolate, staticFile } from 'remotion';
import T from './timeline.json';
import G from './generated.json';

export const TL = T;
export const GEN = G as {
  krousty: { placeholder: boolean }; burgers: { placeholder: boolean };
  wraps: { placeholder: boolean }; regal: { placeholder: boolean };
  craze: boolean; menus: string[];
};

export const RED = '#E3150F';
export const BLACK = '#0B0B0C';
export const GREEN = '#25D366';
export const TITLE = GEN.craze ? 'Craze, LemonMilk' : 'LemonMilk';
export const PRICE = 'LemonMilk';
export const SAFE = { x: 80, top: 250, bottom: 250 };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};
/** interpolation bornée, avec easing */
export const lerp = (f: number, [a, b]: [number, number], [x, y]: [number, number], e: (t: number) => number = ease.out) =>
  interpolate(f, [a, b], [x, y], { easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** bruit lisse déterministe (pour la caméra « à l'épaule ») */
const h = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const noise1 = (x: number) => { const i = Math.floor(x); const f = x - i; const u = f * f * (3 - 2 * f); return mix(h(i), h(i + 1), u) * 2 - 1; };
export const shake = (f: number, seed: number, speed = 0.04) => noise1(f * speed + seed * 31.7);

export const BEAT = (60 / TL.bpm) * TL.fps;
/** 1 sur chaque temps puis décroît : pour les pulsations calées sur le kick */
export const beatPulse = (f: number, decay = 6) => { const p = f % BEAT; return Math.exp(-p / decay); };

export const seqUrl = (name: string, i: number) => staticFile(`seq/${name}/${String(i).padStart(4, '0')}.jpg`);
export const imgUrl = (name: string) => staticFile(`img/${name}`);
export const SEQ_LEN = 300;
