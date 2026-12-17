import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { useCurrentFrame, useDelayRender } from 'remotion';
import * as THREE from 'three';
import { imgUrl, SEQ_LEN, seqUrl } from '../lib';

const cache = new Map<string, Promise<HTMLImageElement>>();
const loadImg = (src: string) => {
  let p = cache.get(src);
  if (!p) {
    p = new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
    cache.set(src, p);
  }
  return p;
};

const newTex = () => {
  const t = new THREE.Texture();
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};

/** Texture qui suit l'image `src` ; `filter` = filtre canvas2D optionnel (ex. désaturation) */
export const useImageTexture = (src: string, filter?: string) => {
  const tex = useMemo(newTex, []);
  const { invalidate } = useThree();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useEffect(() => {
    const h = delayRender(`img ${src}`);
    let alive = true;
    loadImg(src).then((im) => {
      if (!alive) return;
      if (filter) {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const ctx = c.getContext('2d')!; ctx.filter = filter; ctx.drawImage(im, 0, 0);
        tex.image = c;
      } else tex.image = im;
      tex.needsUpdate = true; invalidate(); continueRender(h);
    }).catch((e) => cancelRender(e));
    return () => { alive = false; continueRender(h); };
  }, [src, filter]);
  return tex;
};

/** Texture vidéo image-par-image (séquence JPG pré-extraite, lue en boucle, calée sur useCurrentFrame) */
export const useSeqTexture = (name: string, offset = 0, rate = 1) => {
  const frame = useCurrentFrame();
  const idx = ((Math.floor((frame + offset) * rate) % SEQ_LEN) + SEQ_LEN) % SEQ_LEN + 1;
  return useImageTexture(seqUrl(name, idx));
};

export const useMenuTexture = (file: string, filter?: string) => useImageTexture(imgUrl(file), filter);

/** Texture générée par un canvas 2D (halo, marquee…) */
export const useCanvasTexture = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, deps: unknown[] = []) =>
  useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
