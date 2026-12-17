import { CameraMotionBlur } from '@remotion/motion-blur';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useDelayRender } from 'remotion';
import { GEN, TL } from './lib';
import { S1, S2, S3 } from './scenes/S1S2S3';
import { S4, S5 } from './scenes/S4S5';
import { S6, S7 } from './scenes/S6S7';

const C = TL.cuts;

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const h = delayRender('fonts');
    const faces = [new FontFace('LemonMilk', `url(${staticFile('fonts/LEMONMILK-Bold.otf')})`)];
    if (GEN.craze) faces.push(new FontFace('Craze', `url(${staticFile('fonts/Craze.otf')})`));
    Promise.all(faces.map((fc) => fc.load())).then((ls) => { ls.forEach((l) => document.fonts.add(l)); setOk(true); continueRender(h); }).catch(cancelRender);
  }, []);
  return ok;
};

/** Toutes les scènes, en frames absolues */
const Scenes: React.FC = () => (
  <>
    <Sequence from={C.s1} durationInFrames={C.s2 - C.s1} name="1 Carte figée"><S1 /></Sequence>
    <Sequence from={C.s2} durationInFrames={C.s3 - C.s2} name="2 Fais-la bouger"><S2 /></Sequence>
    <Sequence from={C.s3} durationInFrames={C.s4 - C.s3} name="3 Plongée macro"><S3 /></Sequence>
    <Sequence from={C.s4} durationInFrames={C.s5 - C.s4} name="4 Chiffres"><S4 /></Sequence>
    <Sequence from={C.s5} durationInFrames={C.s6 - C.s5} name="5 Animé / +100"><S5 /></Sequence>
    <Sequence from={C.s6} durationInFrames={C.s7 - C.s6} name="6 Donne faim"><S6 /></Sequence>
    <Sequence from={C.s7} durationInFrames={C.end - C.s7} name="7 CTA"><S7 /></Sequence>
  </>
);

/** Fenêtres où l'on active le flou de mouvement (mouvements rapides) */
export const BLUR_WINDOWS: [number, number][] = [[C.s2 - 9, C.s2 + 12], [C.s3 + 14, C.s3 + 40], [C.s5, C.s5 + 26], [C.s6, C.s6 + 14]];

export const Ad: React.FC<{ motionBlur?: boolean }> = ({ motionBlur = true }) => {
  const ok = useFonts();
  if (!ok) return null;
  const segs: { from: number; to: number; blur: boolean }[] = [];
  let cur = 0;
  for (const [a, b] of motionBlur ? BLUR_WINDOWS : []) { if (a > cur) segs.push({ from: cur, to: a, blur: false }); segs.push({ from: a, to: b, blur: true }); cur = b; }
  segs.push({ from: cur, to: C.end, blur: false });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {segs.map((s) => (
        <Sequence key={s.from} from={s.from} durationInFrames={s.to - s.from} name={s.blur ? 'motion blur' : 'net'}>
          {s.blur
            ? <CameraMotionBlur samples={6} shutterAngle={240}><Sequence from={-s.from}><Scenes /></Sequence></CameraMotionBlur>
            : <Sequence from={-s.from}><Scenes /></Sequence>}
        </Sequence>
      ))}
      <Audio src={staticFile('sound.wav')} />
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="GraphEatAd" component={Ad} durationInFrames={TL.total} fps={TL.fps} width={TL.width} height={TL.height} defaultProps={{ motionBlur: true }} />
    <Composition id="GraphEatAdNoBlur" component={Ad} durationInFrames={TL.total} fps={TL.fps} width={TL.width} height={TL.height} defaultProps={{ motionBlur: false }} />
  </>
);
