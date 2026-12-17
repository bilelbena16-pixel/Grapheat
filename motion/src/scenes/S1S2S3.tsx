import React from 'react';
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion';
import { beatPulse, ease, imgUrl, lerp, mix, shake, TL } from '../lib';
import { CamState, Canvas3D, CameraRig, Dust, Fx, Halo, Post, Studio, TV } from '../three/Stage';
import { useMenuTexture, useSeqTexture } from '../three/textures';
import { Layer, Word } from '../ui/Type';

const C = TL.cuts;
export const S1_LEN = C.s2 - C.s1;
export const S2_LEN = C.s3 - C.s2;
export const S3_LEN = C.s4 - C.s3;

/** caméra en orbite autour de l'écran (posé à l'origine) */
const orbit = (a: number, d: number, y: number, look: [number, number, number], f: number, amp = 1): CamState => ({
  pos: [Math.sin(a) * d + shake(f, 1) * 0.05 * amp, y + shake(f, 2) * 0.05 * amp, Math.cos(a) * d],
  look: [look[0] + shake(f, 3) * 0.03 * amp, look[1] + shake(f, 4) * 0.03 * amp, look[2]],
  roll: shake(f, 5, 0.03) * 0.02 * amp,
});

/* ---------------- 1. LA CARTE FIGÉE ---------------- */
const S1Scene: React.FC<{ f: number }> = ({ f }) => {
  const tex = useMenuTexture('menu_tacos_signatures.jpg', 'grayscale(0.92) brightness(0.62) contrast(1.1)');
  const a = mix(-0.72, -0.48, f / S1_LEN);
  const d = lerp(f, [0, S1_LEN], [8.9, 7.5], ease.inOut);
  const whip = lerp(f, [S1_LEN - 9, S1_LEN], [0, 7], ease.in);
  const cam = orbit(a, d, 0.25, [-0.5 + whip, 0.75, 0], f);
  const fx: Fx = { focus: d - 0.3, range: 0.6, bokeh: 8, bloom: 0.9 };
  return (
    <>
      <CameraRig cam={cam} />
      <Studio red={0.8} />
      <Halo z={-7} scale={15} intensity={0.32} y={0.5} />
      <TV map={tex} glow={0.85} rotation-y={0.05} />
      <Dust t={f} />
      <Post fx={fx} />
    </>
  );
};

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Canvas3D><S1Scene f={f} /></Canvas3D>
      <Layer>
        <div style={{ position: 'absolute', top: 260, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
          <Word f={f} at={6} size={92} out={S1_LEN - 8}>RESTAURATEUR,</Word>
          <Word f={f} at={16} size={132} out={S1_LEN - 7}>TA CARTE</Word>
          <Word f={f} at={26} size={132} out={S1_LEN - 6} color="#cfd6dc" glowColor="#6f8796"
            style={{ transform: `translateX(${f > 40 && f < 52 ? shake(f, 9, 2) * 10 : 0}px)` }}>EST FIGÉE ?</Word>
        </div>
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------------- 2. FAIS-LA BOUGER ---------------- */
const S2Scene: React.FC<{ f: number }> = ({ f }) => {
  const tex = useSeqTexture('krousty');
  const whip = lerp(f, [0, 11], [-7, 0], ease.out);
  const a = lerp(f, [0, S2_LEN], [-0.95, 0.55], ease.inOut);
  const d = 7.6 + Math.sin(f / 30) * 0.35 - lerp(f, [S2_LEN - 20, S2_LEN], [0, 0.6], ease.in);
  const cam = orbit(a, d, 0.2 + Math.sin(f / 22) * 0.35, [whip, 0.85, 0], f, 1.4);
  const fx: Fx = { focus: d, range: 0.9, bokeh: 6, bloom: 0.9 + beatPulse(f) * 0.4, threshold: 0.85 };
  return (
    <>
      <CameraRig cam={cam} />
      <Studio red={1.2} />
      <Halo z={-7} scale={16} intensity={0.45 + beatPulse(f) * 0.2} y={0.4} />
      <TV map={tex} glow={1.0} />
      <Dust t={f + 200} count={180} />
      <Post fx={fx} />
    </>
  );
};

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const pump = 1 + beatPulse(f + 3, 5) * 0.035;
  return (
    <AbsoluteFill>
      <Canvas3D><S2Scene f={f} /></Canvas3D>
      <Layer>
        <div style={{ position: 'absolute', top: 270, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${pump})` }}>
          <Word f={f} at={12} size={170} out={S2_LEN - 10} dir={-1}>FAIS-LA</Word>
          <Word f={f} at={20} size={200} out={S2_LEN - 8} glowK={1.4}>BOUGER.</Word>
        </div>
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------------- 3. PLONGÉE MACRO ---------------- */
const S3Scene: React.FC<{ f: number }> = ({ f }) => {
  const tex = useSeqTexture('krousty', S2_LEN);
  const t = lerp(f, [0, 34], [0, 1], ease.in);
  const a = mix(0.55, 0, lerp(f, [0, 26], [0, 1], ease.inOut));
  const d = mix(7.0, 0.18, t);
  const cam = orbit(a, d, mix(0.2, 0, t), [0, mix(0.85, 0, t), 0], f, 1 - t);
  return (
    <>
      <CameraRig cam={cam} />
      <Studio red={1.2} />
      <Halo z={-7} scale={16} intensity={0.45} y={0.4} />
      <TV map={tex} glow={mix(1.0, 1.15, t)} />
      <Dust t={f + 331} count={180} />
      <Post fx={{ focus: d, range: 0.6, bokeh: 7, bloom: 0.9 + t * 0.6, threshold: 0.85 }} />
    </>
  );
};

export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const dishIn = lerp(f, [24, 36], [0, 1], ease.out);
  const scale = lerp(f, [24, S3_LEN], [1.35, 2.6], ease.in);
  const flash = lerp(f, [S3_LEN - 10, S3_LEN - 3], [0, 1], ease.in) * lerp(f, [S3_LEN - 3, S3_LEN], [1, 0.6]);
  const pix = lerp(f, [24, 40], [1, 0]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {f < 40 && <Canvas3D><S3Scene f={f} /></Canvas3D>}
      <AbsoluteFill style={{ opacity: dishIn, overflow: 'hidden' }}>
        <Img src={imgUrl('wrap_bigbun.jpg')} style={{
          position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '62% 55%',
          transform: `scale(${scale}) rotate(${lerp(f, [24, S3_LEN], [-3, 4])}deg)`, transformOrigin: '60% 52%',
          filter: `blur(${(1 - dishIn) * 14 + flash * 18}px) saturate(1.25) contrast(1.08)`,
        }} />
        {/* grille de sous-pixels : on traverse la dalle */}
        <AbsoluteFill style={{ opacity: pix * 0.6, mixBlendMode: 'multiply',
          backgroundImage: 'repeating-linear-gradient(90deg, #ff4040 0 3px, #40ff40 3px 6px, #4060ff 6px 9px)' }} />
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 55% 50%, transparent 35%, rgba(0,0,0,.75) 100%)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #fff 0%, #E3150F 45%, #000 100%)`, opacity: flash, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};
