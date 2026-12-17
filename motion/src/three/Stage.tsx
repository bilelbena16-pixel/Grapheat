import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { ThreeElements, useFrame, useThree } from '@react-three/fiber';
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import { ThreeCanvas } from '@remotion/three';
import React, { useMemo, useRef } from 'react';
import { useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { RED } from '../lib';
import { useCanvasTexture } from './textures';

export const TV_W = 3.3, TV_H = 1.9, TV_D = 0.16;
export const SCR_W = 3.16, SCR_H = 3.16 * 9 / 16;

/** Écran TV : coque métal (RoundedBox), bezel noir, dalle émissive, LED rouge en dessous */
export const TV: React.FC<{ map: THREE.Texture; glow?: number; screenAlpha?: number } & ThreeElements['group']> = ({ map, glow = 1, screenAlpha = 1, ...g }) => (
  <group {...g}>
    <RoundedBox args={[TV_W, TV_H, TV_D]} radius={0.06} smoothness={6} position={[0, 0, -TV_D / 2]}>
      <meshStandardMaterial color="#8a8d93" metalness={1} roughness={0.18} envMapIntensity={1.6} />
    </RoundedBox>
    {/* bezel noir laqué */}
    <mesh position={[0, 0, 0.003]}>
      <planeGeometry args={[TV_W - 0.06, TV_H - 0.06]} />
      <meshPhysicalMaterial color="#050506" roughness={0.12} metalness={0.2} clearcoat={1} clearcoatRoughness={0.05} />
    </mesh>
    {/* dalle */}
    <mesh position={[0, 0, 0.006]}>
      <planeGeometry args={[SCR_W, SCR_H]} />
      <meshBasicMaterial map={map} toneMapped={false} color={new THREE.Color(glow, glow, glow)} transparent={screenAlpha < 1} opacity={screenAlpha} />
    </mesh>
    {/* reflet vitre */}
    <mesh position={[0, 0, 0.008]}>
      <planeGeometry args={[SCR_W, SCR_H]} />
      <meshPhysicalMaterial transparent opacity={0.08} roughness={0} metalness={0} color="#ffffff" clearcoat={1} />
    </mesh>
    {/* LED rouge sous l'écran (attrapée par le bloom) */}
    <mesh position={[0, -TV_H / 2 - 0.02, -0.05]}>
      <boxGeometry args={[TV_W * 0.7, 0.008, 0.008]} />
      <meshBasicMaterial color={new THREE.Color(RED).multiplyScalar(2.5)} toneMapped={false} />
    </mesh>
  </group>
);

/** Studio sans fichier HDR : des softbox procédurales pour que la tranche métal reflète */
export const Studio: React.FC<{ red?: number }> = ({ red = 1 }) => (
  <>
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 1.2, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={2.5} position={[-5, 0, 1]} scale={[1, 6, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" color={RED} intensity={6 * red} position={[5, 0, -1]} scale={[1.5, 6, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="ring" color={RED} intensity={4 * red} position={[0, -3, -4]} scale={4} />
    </Environment>
    <ambientLight intensity={0.15} />
    <pointLight position={[3, 2, 3]} intensity={30} color="#ffffff" />
    <pointLight position={[-3, -1, -2]} intensity={60 * red} color={RED} />
  </>
);

/** Grand halo rouge derrière la scène */
export const Halo: React.FC<{ z?: number; scale?: number; intensity?: number; color?: string; y?: number }> = ({ z = -8, scale = 22, intensity = 1, color = RED, y = 0 }) => {
  const tex = useCanvasTexture(512, 512, (ctx) => {
    const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
  });
  return (
    <mesh position={[0, y, z]} scale={scale}>
      <planeGeometry />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending}
        color={new THREE.Color(color).multiplyScalar(intensity)} />
    </mesh>
  );
};

/** Poussières lumineuses : donnent la profondeur, deviennent du bokeh */
export const Dust: React.FC<{ count?: number; spread?: number; t: number; color?: string; size?: number }> = ({ count = 140, spread = 10, t, color = '#ffd2c8', size = 0.05 }) => {
  const base = useMemo(() => {
    const a = new Float32Array(count * 3);
    let s = 7;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < count; i++) { a[i * 3] = (r() - 0.5) * spread; a[i * 3 + 1] = (r() - 0.5) * spread * 1.6; a[i * 3 + 2] = (r() - 0.5) * spread - 1; }
    return a;
  }, [count, spread]);
  const pos = useMemo(() => {
    const p = new Float32Array(base.length);
    for (let i = 0; i < count; i++) {
      p[i * 3] = base[i * 3] + Math.sin(t * 0.02 + i) * 0.15;
      p[i * 3 + 1] = base[i * 3 + 1] + ((t * 0.006 + i * 0.37) % 2) - 1;
      p[i * 3 + 2] = base[i * 3 + 2];
    }
    return p;
  }, [t, base, count]);
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial size={size} color={new THREE.Color(color).multiplyScalar(3)} toneMapped={false} transparent opacity={0.85} sizeAttenuation depthWrite={false} />
    </points>
  );
};

export type CamState = { pos: [number, number, number]; look: [number, number, number]; roll?: number; fov?: number };

/** Applique la caméra calculée par la scène à chaque image */
export const CameraRig: React.FC<{ cam: CamState }> = ({ cam }) => {
  const { camera } = useThree();
  useFrame(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...cam.pos);
    c.up.set(Math.sin(cam.roll ?? 0), Math.cos(cam.roll ?? 0), 0);
    c.lookAt(...cam.look);
    if (cam.fov && c.fov !== cam.fov) { c.fov = cam.fov; c.updateProjectionMatrix(); }
  }, -1);
  return null;
};

export type Fx = { focus: number; range?: number; bokeh?: number; bloom?: number; threshold?: number; vignette?: number };

/** Post-traitement : profondeur de champ + bloom + vignette + grain */
export const Post: React.FC<{ fx: Fx }> = ({ fx }) => {
  const dof = useRef<any>(null);
  const bloom = useRef<any>(null);
  useFrame(() => {
    if (dof.current) {
      dof.current.cocMaterial.worldFocusDistance = fx.focus;
      dof.current.cocMaterial.worldFocusRange = fx.range ?? 1.2;
      dof.current.bokehScale = fx.bokeh ?? 5;
    }
    if (bloom.current) bloom.current.intensity = fx.bloom ?? 1.1;
  }, -1);
  return (
    <EffectComposer multisampling={4}>
      <DepthOfField ref={dof} worldFocusDistance={fx.focus} worldFocusRange={fx.range ?? 1.2} bokehScale={fx.bokeh ?? 5} />
      <Bloom ref={bloom} mipmapBlur intensity={fx.bloom ?? 1.1} luminanceThreshold={fx.threshold ?? 0.75} luminanceSmoothing={0.2} />
      <Noise opacity={0.05} premultiply />
      <Vignette darkness={fx.vignette ?? 0.75} offset={0.25} />
    </EffectComposer>
  );
};

/** Canvas 3D plein cadre */
export const Canvas3D: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = '#050505' }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 40, near: 0.05, far: 100, position: [0, 0, 8] }}
      gl={{ antialias: false, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }} dpr={1}>
      <color attach="background" args={[bg]} />
      {children}
    </ThreeCanvas>
  );
};
