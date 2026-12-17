import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { beatPulse, clamp, ease, GREEN, imgUrl, lerp, mix, PRICE, RED, shake, TITLE, TL } from '../lib';
import { CameraRig, Canvas3D, Dust, Halo, Post, Studio, TV } from '../three/Stage';
import { useSeqTexture } from '../three/textures';
import { glow, Layer, Word } from '../ui/Type';

const C = TL.cuts;
export const S6_LEN = C.s7 - C.s6;
export const S7_LEN = C.end - C.s7;

/* ---------------- 6. UNE CARTE QUI DONNE FAIM ---------------- */
const S6Scene: React.FC<{ f: number }> = ({ f }) => {
  const wraps = useSeqTexture('wraps', 30);
  const regal = useSeqTexture('regal', 90);
  const tIn = lerp(f, [0, 16], [0, 1], ease.out);
  const a = Math.sin(f / 45) * 0.12;
  const d = mix(11.5, 10.2, f / S6_LEN);
  return (
    <>
      <CameraRig cam={{ pos: [Math.sin(a) * d, Math.sin(f / 33) * 0.2, Math.cos(a) * d], look: [0, 0, 0], roll: shake(f, 7, 0.04) * 0.03 }} />
      <Studio red={1} />
      <Halo z={-6} scale={14} intensity={0.22} />
      <TV map={wraps} glow={1.2} position={[mix(-6, -0.25, tIn), 2.75, -0.4]} rotation={[0.1, mix(1.2, 0.42, tIn), -0.07]} />
      <TV map={regal} glow={1.2} position={[mix(6, 0.25, tIn), -2.75, 0.2]} rotation={[-0.1, mix(-1.2, -0.42, tIn), 0.06]} />
      <Dust t={f} count={150} spread={12} />
      <Post fx={{ focus: d, range: 1.6, bokeh: 6, bloom: 1.2 }} />
    </>
  );
};

/** FAIM. qui coule comme une sauce : coulures (rect + goutte) fusionnées par un filtre « goo » */
const DRIPS = [
  { x: 0.07, w: 26, at: 4, len: 120 }, { x: 0.19, w: 18, at: 9, len: 70 }, { x: 0.33, w: 30, at: 6, len: 170 },
  { x: 0.47, w: 20, at: 12, len: 95 }, { x: 0.6, w: 28, at: 3, len: 210 }, { x: 0.74, w: 22, at: 10, len: 130 }, { x: 0.86, w: 26, at: 7, len: 90 },
];
const Faim: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const W = 900, H = 520, base = 200, L = f - at;
  const tw = 860, x0 = (W - tw) / 2;
  const appear = lerp(L, [0, 10], [0, 1], ease.out);
  const drips = DRIPS.map((d, i) => {
    const t = clamp((L - d.at) / 46);
    const len = d.len * ease.out(t);
    const fall = L - d.at - 46 > 0 && i % 3 === 0 ? (L - d.at - 46) ** 2 * 0.25 : 0;
    return { cx: x0 + d.x * tw + d.w / 2, w: d.w, len, fall, on: t > 0 };
  });
  const Text = (p: React.SVGProps<SVGTextElement>) => (
    <text x={W / 2} y={base} textAnchor="middle" textLength={tw} lengthAdjust="spacingAndGlyphs" fontFamily={TITLE} fontSize={250} {...p}>FAIM.</text>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible', opacity: appear, transform: `scale(${mix(1.25, 1, appear)})`, filter: `blur(${(1 - appear) * 12}px) drop-shadow(0 0 30px ${RED}) drop-shadow(0 0 70px ${RED})` }}>
      <defs>
        <filter id="goo"><feGaussianBlur stdDeviation="7" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" /></filter>
        <linearGradient id="hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb39e" /><stop offset="0.35" stopColor="#ff3b22" /><stop offset="1" stopColor={RED} /></linearGradient>
        <linearGradient id="sauce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff3a26" /><stop offset="0.5" stopColor={RED} /><stop offset="1" stopColor="#9c0d06" /></linearGradient>
      </defs>
      <g filter="url(#goo)" fill="url(#sauce)">
        <Text />
        {drips.map((d, i) => d.on && (
          <g key={i}>
            <rect x={d.cx - d.w / 2} y={base - 30} width={d.w} height={d.len + 30} rx={d.w / 2} />
            <circle cx={d.cx} cy={base + d.len + d.fall} r={d.w * 0.72} />
          </g>
        ))}
      </g>
      <Text fill="url(#hot)" />
      {/* reflets brillants sur la sauce */}
      <Text fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={1.5} style={{ mixBlendMode: 'screen' }} />
      {drips.map((d, i) => d.on && d.len > 20 && (
        <rect key={i} x={d.cx - d.w * 0.22} y={base + 6} width={d.w * 0.16} height={Math.max(0, d.len - 14)} rx={3} fill="rgba(255,255,255,.45)" />
      ))}
    </svg>
  );
};

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Canvas3D><S6Scene f={f} /></Canvas3D>
      <Layer>
        <div style={{ position: 'absolute', top: 700, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1 + beatPulse(f, 5) * 0.02})` }}>
          <Word f={f} at={8} size={104} out={S6_LEN - 7}>UNE CARTE</Word>
          <Word f={f} at={14} size={104} out={S6_LEN - 7} dir={-1}>QUI DONNE</Word>
          <div style={{ marginTop: 6, opacity: lerp(f, [S6_LEN - 7, S6_LEN], [1, 0]) }}><Faim f={f} at={22} /></div>
        </div>
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------------- 7. FIN / CTA ---------------- */
const Bokeh: React.FC<{ f: number }> = ({ f }) => (
  <>
    {Array.from({ length: 16 }).map((_, i) => {
      const x = (i * 137) % 1080, y = (i * 263) % 1920, r = 30 + ((i * 53) % 70);
      return <div key={i} style={{
        position: 'absolute', left: x + Math.sin(f / 40 + i) * 30, top: y - f * (0.4 + (i % 3) * 0.3), width: r, height: r, borderRadius: '50%',
        background: i % 3 ? 'rgba(255,90,70,.18)' : 'rgba(255,255,255,.12)', filter: 'blur(6px)',
      }} />;
    })}
  </>
);

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const logo = lerp(f, [0, 18], [0, 1], ease.out);
  const price = lerp(f, [18, 28], [0, 1], ease.back);
  const priceHit = f >= 18 ? Math.exp(-(f - 18) / 5) : 0;
  const strike = lerp(f, [24, 32], [0, 1], ease.inOut);
  const cta = lerp(f, [28, 40], [0, 1], ease.out);
  const dm = lerp(f, [36, 46], [0, 1], ease.out);
  const push = mix(1, 1.045, f / S7_LEN);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #000 0%, #0B0B0C 40%, #5a0905 52%, ${RED} 64%, ${RED} 100%)`, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 20%, rgba(255,255,255,.07) 0%, transparent 40%)' }} />
      <Bokeh f={f} />
      <AbsoluteFill style={{ transform: `scale(${push}) rotate(${shake(f, 2, 0.03) * 0.4}deg)`, transformOrigin: '50% 45%' }}>
        {/* logo qui sort du flou */}
        <div style={{ position: 'absolute', top: 280, left: 120, right: 120, display: 'flex', justifyContent: 'center' }}>
          <Img src={imgUrl('logo_grapheat.png')} style={{
            width: 840, opacity: logo, transform: `scale(${mix(1.3, 1, logo)})`,
            filter: `blur(${(1 - logo) * 30}px) drop-shadow(0 0 ${10 + 30 * (1 - logo) + 10}px rgba(227,21,15,.9)) drop-shadow(0 0 40px rgba(255,255,255,.25))`,
          }} />
        </div>
        <div style={{ position: 'absolute', top: 500, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Word f={f} at={8} size={118}>MENU BOARD</Word>
          <Word f={f} at={13} size={170} glowK={1.3}>ANIMÉ</Word>
        </div>
        {/* prix */}
        <div style={{ position: 'absolute', top: 870, left: 80, right: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
          <div style={{
            width: 330, height: 330, borderRadius: '50%', background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${price * (1 + priceHit * 0.12)}) rotate(${mix(-40, -8, price)}deg)`,
            boxShadow: `0 20px 60px rgba(0,0,0,.45), 0 0 ${40 + priceHit * 80}px rgba(255,255,255,${0.35 + priceHit * 0.5})`,
          }}>
            <div style={{ fontFamily: PRICE, fontSize: 120, color: RED, lineHeight: 1 }}>90€</div>
            <div style={{ fontFamily: PRICE, fontSize: 30, color: '#0B0B0C', marginTop: 8, letterSpacing: '0.06em' }}>/ ÉCRAN</div>
          </div>
          <div style={{ position: 'relative', fontFamily: PRICE, fontSize: 92, color: '#fff', opacity: lerp(f, [20, 28], [0, 0.95]), textShadow: '0 6px 20px rgba(0,0,0,.4)' }}>
            150€
            <div style={{ position: 'absolute', left: -10, top: '48%', height: 12, width: `calc(${strike * 100}% + 20px)`, background: '#0B0B0C', transform: 'rotate(-12deg)', borderRadius: 6 }} />
          </div>
        </div>
        {/* CTA */}
        <div style={{
          position: 'absolute', top: 1270, left: 100, right: 100, background: '#0B0B0C', borderRadius: 34, padding: '40px 30px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
          opacity: cta, transform: `translateY(${(1 - cta) * 140}px) rotateX(${(1 - cta) * 40}deg)`, boxShadow: '0 30px 80px rgba(0,0,0,.45)',
        }}>
          <div style={{ fontFamily: PRICE, fontSize: 44, color: '#fff', whiteSpace: 'nowrap' }}>
            DEVIS RAPIDE VIA <span style={{ color: GREEN, textShadow: `0 0 18px ${GREEN}88` }}>WHATSAPP</span>
          </div>
          <div style={{ fontFamily: PRICE, fontSize: 60, color: '#fff', letterSpacing: '0.02em', whiteSpace: 'nowrap', textShadow: glow(RED, 0.4) }}>+33 7 67 21 87 38</div>
        </div>
        <div style={{ position: 'absolute', top: 1590, left: 80, right: 80, textAlign: 'center', fontFamily: PRICE, fontSize: 40, color: '#fff', opacity: dm, transform: `translateY(${(1 - dm) * 30}px)` }}>
          ou en DM <span style={{ color: '#0B0B0C' }}>@graph_eat16</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
