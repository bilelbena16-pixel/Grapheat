import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { beatPulse, clamp, ease, GEN, lerp, mix, PRICE, RED, shake, TITLE, TL } from '../lib';
import { CameraRig, Canvas3D, Dust, Halo, Post, SCR_H, SCR_W, Studio, TV } from '../three/Stage';
import { useCanvasTexture, useMenuTexture, useSeqTexture } from '../three/textures';
import { glow, Layer, Word } from '../ui/Type';

const C = TL.cuts;
export const S4_LEN = C.s5 - C.s4;
export const S4_MORPH = C.s4b - C.s4;
export const S5_LEN = C.s6 - C.s5;

/* ---------------- 4. LES CHIFFRES ---------------- */
const WallTile: React.FC<{ file: string; p: [number, number, number] }> = ({ file, p }) => {
  const tex = useMenuTexture(file);
  return (
    <mesh position={p}>
      <planeGeometry args={[SCR_W * 0.62, SCR_H * 0.62]} />
      <meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(0.07, 0.065, 0.065)} />
    </mesh>
  );
};

const S4Scene: React.FC<{ f: number }> = ({ f }) => {
  const tiles = useMemo(() => {
    const out: { file: string; p: [number, number, number] }[] = [];
    const m = GEN.menus;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
      out.push({ file: m[(r * 4 + c + r) % m.length], p: [(c - 1.5) * 2.08 + (r % 2) * 0.5, (r - 3) * 1.2, 0] });
    }
    return out;
  }, []);
  const z = mix(6.5, 5.6, f / S4_LEN);
  return (
    <>
      <CameraRig cam={{ pos: [Math.sin(f / 50) * 0.6, Math.cos(f / 60) * 0.4, z], look: [0, 0, -4], roll: Math.sin(f / 70) * 0.04 }} />
      <Studio red={0.6} />
      <group position={[0, 0, -4]} rotation={[0.08, 0.38 - f * 0.0012, -0.06]}>
        {tiles.map((t, i) => <WallTile key={i} {...t} />)}
      </group>
      <Halo z={-3} scale={12} intensity={0.35} />
      <Dust t={f} count={160} spread={9} />
      <Post fx={{ focus: 1.2, range: 0.4, bokeh: 13, bloom: 0.8, vignette: 0.95 }} />
    </>
  );
};

const Neon: React.FC<{ f: number; value: string; at: number }> = ({ f, value, at }) => {
  const hit = Math.exp(-Math.max(0, f - at) / 5) * (f >= at ? 1 : 0);
  const flick = f < at ? 0.75 + 0.25 * Math.abs(shake(f, 11, 1.7)) : 1;
  return (
    <div style={{
      fontFamily: TITLE, fontSize: 400, lineHeight: 1, color: '#fff3ef', whiteSpace: 'nowrap',
      textShadow: glow(RED, 1.6 + hit * 1.5), WebkitTextStroke: `4px ${RED}`, opacity: flick,
      transform: `scale(${1 + hit * 0.12}) translate(${shake(f, 13, 3) * hit * 18}px, ${shake(f, 14, 3) * hit * 18}px)`,
    }}>{value}</div>
  );
};

const Caption: React.FC<{ f: number; at: number; out: number; lines: string[]; source: string }> = ({ f, at, out, lines, source }) => (
  <div style={{ position: 'absolute', top: 1010, left: 80, right: 80, textAlign: 'center' }}>
    {lines.map((l, i) => (
      <Word key={l} f={f} at={at + i * 4} out={out} size={54} font={PRICE} glowK={0.35} sheen={false} style={{ lineHeight: 1.18, whiteSpace: 'normal' }}>{l}</Word>
    ))}
    <div style={{
      marginTop: 46, fontFamily: PRICE, fontSize: 26, letterSpacing: '0.08em', color: 'rgba(255,255,255,.62)',
      opacity: lerp(f, [at + 14, at + 24], [0, 1]) * lerp(f, [out, out + 6], [1, 0]),
    }}>{source}</div>
  </div>
);

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const M = S4_MORPH;
  // 80 : compteur 0 -> 80 ; puis glitch -> 30
  let num: string;
  if (f < M - 8) num = String(Math.round(lerp(f, [3, 20], [0, 80], ease.out)));
  else if (f < M) { const g = ['8', '3', '6', '0', '9', '1']; num = g[(f * 3) % 6] + g[(f * 5 + 2) % 6]; }
  else num = '30';
  const glitch = f >= M - 8 && f < M + 3;
  const outA = lerp(f, [S4_LEN - 8, S4_LEN], [0, 1], ease.in);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Canvas3D bg="#020202"><S4Scene f={f} /></Canvas3D>
      <Layer>
        <div style={{
          position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', justifyContent: 'center',
          filter: `blur(${(glitch ? 6 : 0) + outA * 30}px)`, opacity: 1 - outA, transform: `translateX(${glitch ? shake(f, 4, 4) * 30 : 0}px) scale(${1 + outA * 0.5})`,
        }}>
          <Neon f={f} value={`${num}%`} at={f < M - 8 ? 20 : M} />
        </div>
        {glitch && <div style={{ position: 'absolute', top: 360, left: 0, right: 0, display: 'flex', justifyContent: 'center', mixBlendMode: 'screen', opacity: 0.7, transform: `translateX(${shake(f, 8, 5) * 40}px)` }}>
          <div style={{ fontFamily: TITLE, fontSize: 400, lineHeight: 1, color: '#00e5ff', whiteSpace: 'nowrap' }}>{num}%</div>
        </div>}
        <Caption f={f} at={22} out={M - 10} lines={['DES RESTAURATEURS VOIENT', 'PLUS DE CLIENTS COMMANDER', 'AVEC UN ÉCRAN DYNAMIQUE']} source="SOURCE : YODECK, 2022" />
        <Caption f={f} at={M + 4} out={S4_LEN - 9} lines={['DES CLIENTS DISENT QUE', "L'ÉCRAN INFLUENCE", "CE QU'ILS COMMANDENT"]} source="SOURCE : COMMERCIAL INTEGRATOR" />
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------------- 5. ANIMÉ ANIMÉ ANIMÉ / +100 PROJETS ---------------- */
const Marquee: React.FC<{ f: number; y: number; z: number; speed: number; rot: number }> = ({ f, y, z, speed, rot }) => {
  const tex = useCanvasTexture(2400, 300, (ctx) => {
    ctx.font = `230px ${TITLE.split(',')[0]}`;
    ctx.textBaseline = 'middle'; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    const word = 'ANIMÉ  ';
    const w = ctx.measureText(word).width;
    for (let x = 0; x < 2400; x += w) ctx.strokeText(word, x, 155);
  });
  const t = useMemo(() => { const c = tex.clone(); c.wrapS = THREE.RepeatWrapping; c.repeat.set(1, 1); c.needsUpdate = true; return c; }, [tex]);
  t.offset.x = f * speed;
  return (
    <mesh position={[0, y, z]} rotation-z={rot}>
      <planeGeometry args={[24, 3]} />
      <meshBasicMaterial map={t} transparent toneMapped={false} opacity={0.9} depthWrite={false} />
    </mesh>
  );
};

const STACK: { kind: 'seq' | 'img'; src: string; p: [number, number, number]; r: [number, number, number]; at: number; from: [number, number, number] }[] = [
  { kind: 'img', src: 'menu_hothood_naan.jpg', p: [0.9, -2.3, -5.2], r: [0.05, -0.5, 0.06], at: 0, from: [12, -6, -30] },
  { kind: 'img', src: 'menu_tacos_signatures.jpg', p: [-0.9, -1.5, -3.6], r: [0.02, 0.45, -0.05], at: 4, from: [-14, 4, -28] },
  { kind: 'seq', src: 'regal', p: [0.6, -0.7, -2.0], r: [-0.04, -0.35, 0.04], at: 8, from: [10, 8, -26] },
  { kind: 'img', src: 'menu_hcrousty_tenders.jpg', p: [-0.5, 0.0, -0.6], r: [0.03, 0.3, -0.03], at: 12, from: [-12, -8, -24] },
  { kind: 'seq', src: 'burgers', p: [0.15, 0.55, 0.7], r: [0.0, -0.12, 0.02], at: 16, from: [0, -10, -22] },
];
const Flying: React.FC<{ f: number; i: number }> = ({ f, i }) => {
  const s = STACK[i];
  const seq = useSeqTexture(s.kind === 'seq' ? s.src : 'regal', i * 40);
  const img = useMenuTexture(s.kind === 'img' ? s.src : 'menu_hothood_naan.jpg');
  const t = lerp(f, [s.at, s.at + 18], [0, 1], ease.out);
  const pos = s.p.map((v, k) => mix(s.from[k], v, t)) as [number, number, number];
  const rot = s.r.map((v, k) => v + (1 - t) * (k === 1 ? 2.4 : 0.6) * (i % 2 ? 1 : -1)) as [number, number, number];
  pos[1] += Math.sin(f / 18 + i) * 0.04;
  return <TV map={s.kind === 'seq' ? seq : img} glow={1.15} position={pos} rotation={rot} scale={0.82} />;
};

const S5Scene: React.FC<{ f: number }> = ({ f }) => {
  const a = Math.sin(f / 40) * 0.25 - 0.1;
  return (
    <>
      <CameraRig cam={{ pos: [Math.sin(a) * 8.2, 0.6 + Math.sin(f / 30) * 0.2, Math.cos(a) * 8.2 - lerp(f, [0, S5_LEN], [0, 1.2])], look: [0, -0.9, -2], roll: shake(f, 3, 0.05) * 0.05 + 0.04 }} />
      <Studio red={0.3} />
      <Marquee f={f} y={2.9} z={-9} speed={0.006} rot={-0.12} />
      <Marquee f={f} y={0.1} z={-10} speed={-0.0045} rot={-0.12} />
      <Marquee f={f} y={-2.7} z={-11} speed={0.005} rot={-0.12} />
      <Marquee f={f} y={-5.5} z={-12} speed={-0.004} rot={-0.12} />
      <group position={[0, -1.3, 0]}>{STACK.map((_, i) => <Flying key={i} f={f} i={i} />)}</group>
      <Dust t={f} count={80} color="#ffffff" />
      <Post fx={{ focus: 7.6, range: 2.2, bokeh: 6, bloom: 0.7, threshold: 0.9, vignette: 0.55 }} />
    </>
  );
};

export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const hit = f >= 16 ? Math.exp(-(f - 16) / 5) : 0;
  return (
    <AbsoluteFill>
      <Canvas3D bg={RED}><S5Scene f={f} /></Canvas3D>
      <Layer>
        <div style={{ position: 'absolute', top: 260, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1 + hit * 0.1 + beatPulse(f, 5) * 0.02})` }}>
          <Word f={f} at={12} size={330} out={S5_LEN - 7} glowColor="#000" glowK={0.6}>+100</Word>
          <Word f={f} at={20} size={92} out={S5_LEN - 6} glowColor="#000" glowK={0.5} style={{ marginTop: 8 }}>PROJETS RÉALISÉS</Word>
        </div>
      </Layer>
      <AbsoluteFill style={{ background: '#fff', opacity: clamp(1 - f / 4) * 0.8, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};
