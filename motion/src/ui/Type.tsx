import React from 'react';
import { clamp, ease, lerp, RED, TITLE } from '../lib';

/** Ombre portée + halo : la typo « brille » */
export const glow = (color = RED, k = 1) =>
  [`0 0 ${6 * k}px rgba(255,255,255,.55)`, `0 0 ${18 * k}px ${color}`, `0 0 ${44 * k}px ${color}`, `0 0 ${90 * k}px ${color}`, `0 ${10 * k}px ${30 * k}px rgba(0,0,0,.55)`].join(',');

/**
 * Un mot qui entre : flou -> net, monte, petite rotation 3D, reflet qui balaie.
 * f = frame locale ; at = frame d'entrée.
 */
export const Word: React.FC<{
  f: number; at: number; children: string; size: number; color?: string; glowColor?: string; glowK?: number;
  out?: number; font?: string; sheen?: boolean; style?: React.CSSProperties; dir?: 1 | -1;
}> = ({ f, at, children, size, color = '#fff', glowColor = RED, glowK = 1, out, font = TITLE, sheen = true, style, dir = 1 }) => {
  const t = lerp(f, [at, at + 12], [0, 1], ease.out);
  const o = out !== undefined ? lerp(f, [out, out + 8], [0, 1], ease.in) : 0;
  const blur = (1 - t) * 18 + o * 24;
  const sheenX = lerp(f, [at + 4, at + 26], [-60, 160], ease.inOut);
  return (
    <div style={{
      fontFamily: font, fontSize: size, lineHeight: 0.92, color, letterSpacing: '-0.01em', whiteSpace: 'nowrap',
      opacity: clamp(t * 1.4) * (1 - o),
      transform: `translate3d(${dir * (1 - t) * 60 + o * -140}px, ${(1 - t) * 70}px, 0) rotateX(${(1 - t) * 50}deg) rotateY(${dir * (1 - t) * -18}deg) scale(${1 + (1 - t) * 0.25 + o * 0.3})`,
      filter: `blur(${blur}px)`, textShadow: glow(glowColor, glowK), position: 'relative', ...style,
    }}>
      {children}
      {sheen && (
        <span aria-hidden style={{
          position: 'absolute', inset: 0, color: 'transparent', textShadow: 'none',
          backgroundImage: `linear-gradient(105deg, transparent ${sheenX - 18}%, rgba(255,255,255,.95) ${sheenX}%, transparent ${sheenX + 18}%)`,
          WebkitBackgroundClip: 'text', backgroundClip: 'text', mixBlendMode: 'screen',
        }}>{children}</span>
      )}
    </div>
  );
};

/** Calque plein cadre centré horizontalement, avec perspective pour les rotations */
export const Layer: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: 'absolute', inset: 0, perspective: 1400, perspectiveOrigin: '50% 40%', ...style }}>{children}</div>
);
