/**
 * ============================================================================
 *  src/utils/proceduralShadersAndTextures.ts
 *  Generación procedural 100 % offline de texturas (Canvas 2D) y shaders GLSL.
 *
 *  - Texturas equirectangulares 1024×512 cacheadas por tipo.
 *  - Ruido value-noise + fBm implementado en JavaScript (sin dependencias).
 *  - ShaderMaterial del Sol: plasma animado, manchas solares y corona.
 *  - Shader Fresnel para halos atmosféricos (AdditiveBlending + BackSide).
 *  - Texturas de anillos con división de Cassini y alfa por partícula.
 * ============================================================================
 */

import * as THREE from 'three';
import type { TextureKind } from '../types/astronomy';

/* --------------------------------------------------------------------------
 * Utilidades de ruido determinista (value-noise + fBm)
 * ------------------------------------------------------------------------ */

/** Hash entero determinista 2D → [0, 1). */
function hash2(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 974634569);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Interpolación suave (smoothstep). */
function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Value-noise bilineal 2D, período horizontal `px` para textura esférica. */
function valueNoise(x: number, y: number, seed: number, px: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const x0 = ((xi % px) + px) % px;
  const x1 = (x0 + 1) % px;
  const w = smooth(xf);
  const h = smooth(yf);
  const n00 = hash2(x0, yi, seed);
  const n10 = hash2(x1, yi, seed);
  const n01 = hash2(x0, yi + 1, seed);
  const n11 = hash2(x1, yi + 1, seed);
  const nx0 = n00 + (n10 - n00) * w;
  const nx1 = n01 + (n11 - n01) * w;
  return nx0 + (nx1 - nx0) * h;
}

/**
 * Fractal Brownian Motion: suma de octavas de value-noise.
 * El eje u (longitud) se envuelve en el período para evitar costuras.
 */
function fbm(u: number, v: number, octaves: number, seed: number, freq = 4): number {
  let amp = 0.5;
  let sum = 0;
  let norm = 0;
  let fx = freq;
  let fy = freq / 2;
  let s = seed;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise(u * fx, v * fy, s, Math.round(fx));
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
    s = (s * 16807 + 11) % 2147483647;
  }
  return sum / norm;
}

/** Mezcla lineal de colores en espacio RGB [0..255]. */
function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Crea un lienzo Offscreen con fallback a canvas normal. */
function createCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo obtener el contexto 2D del canvas');
  return { canvas, ctx };
}

/* --------------------------------------------------------------------------
 * Generadores de texturas por tipo
 * ------------------------------------------------------------------------ */

type RGB = [number, number, number];

const W = 1024;
const H = 512;

/** Paletas reutilizables. */
const P = {
  craterBase: [150, 138, 128] as RGB,
  craterDark: [88, 80, 74] as RGB,
  craterLight: [198, 190, 180] as RGB,
  venusBase: [226, 190, 120] as RGB,
  venusSwirl: [244, 218, 160] as RGB,
  venusDark: [188, 148, 88] as RGB,
  oceanDeep: [8, 42, 96] as RGB,
  oceanShallow: [22, 92, 158] as RGB,
  landGreen: [58, 112, 54] as RGB,
  landDark: [34, 76, 38] as RGB,
  desert: [168, 142, 84] as RGB,
  ice: [236, 242, 248] as RGB,
  marsBase: [188, 108, 66] as RGB,
  marsDark: [128, 66, 42] as RGB,
  marsLight: [214, 148, 104] as RGB,
  marsPolar: [238, 234, 228] as RGB,
  jupCream: [226, 200, 168] as RGB,
  jupBrown: [168, 122, 84] as RGB,
  jupRust: [188, 108, 72] as RGB,
  jupWhite: [240, 228, 208] as RGB,
  satGold: [228, 202, 150] as RGB,
  satBand: [196, 166, 112] as RGB,
  satPale: [240, 224, 184] as RGB,
  uraCyan: [150, 214, 214] as RGB,
  uraLight: [186, 232, 232] as RGB,
  nepCobalt: [58, 92, 208] as RGB,
  nepDark: [34, 56, 168] as RGB,
  nepWhite: [210, 224, 244] as RGB,
  rockyBase: [128, 118, 108] as RGB,
  rockyDark: [72, 64, 58] as RGB,
  icyBright: [226, 230, 238] as RGB,
  icyCrack: [158, 178, 198] as RGB,
  volcanoYellow: [226, 200, 72] as RGB,
  volcanoOrange: [214, 118, 44] as RGB,
  volcanoBrown: [140, 96, 52] as RGB,
  nucleusDark: [92, 96, 104] as RGB,
  nucleusLight: [150, 156, 164] as RGB,
};

/** Generador de la superficie de Mercurio: cráteres sobre base gris. */
function genMercurio(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 6, 11, 6);
      const m = fbm(u + 3.7, v + 1.3, 4, 77, 14);
      let t = n * 0.7 + m * 0.3;
      // cráteres: manchas circulares con borde brillante
      const crater = valueNoise(u * 24, v * 12, 999, 24);
      if (crater > 0.82) t -= 0.35 * (crater - 0.82) / 0.18;
      else if (crater > 0.78) t += 0.12;
      const i = (y * W + x) * 4;
      d[i] = mix(P.craterDark[0], P.craterLight[0], t);
      d[i + 1] = mix(P.craterDark[1], P.craterLight[1], t);
      d[i + 2] = mix(P.craterDark[2], P.craterLight[2], t);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Venus: espirales de nubes de ácido azufre. */
function genVenus(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // distorsión senoidal para dar aspecto de nudos atmosféricos
      const swirl = Math.sin(v * 18 + fbm(u, v, 4, 33, 3) * 6) * 0.5 + 0.5;
      const n = fbm(u * 1.5 + swirl * 0.4, v * 2.2, 5, 55, 5);
      const t = Math.min(1, Math.max(0, n * 0.75 + swirl * 0.25));
      const i = (y * W + x) * 4;
      d[i] = mix(P.venusDark[0], P.venusSwirl[0], t);
      d[i + 1] = mix(P.venusDark[1], P.venusSwirl[1], t);
      d[i + 2] = mix(P.venusDark[2], P.venusSwirl[2], t);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Tierra: continentes con fBm, océanos, casquetes polares y máscaras
 * especulares. Devuelve el canvas de color; la rugosidad se genera aparte.
 */
function genTierra(): { color: HTMLCanvasElement; roughness: HTMLCanvasElement } {
  const col = createCanvas(W, H);
  const rough = createCanvas(W, H);
  const imgC = col.ctx.createImageData(W, H);
  const imgR = rough.ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = Math.abs(v - 0.5) * 2; // 0 ecuador → 1 polos
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const continents = fbm(u, v, 6, 101, 3);
      const detail = fbm(u * 2, v * 2, 5, 202, 8);
      const landT = continents * 0.78 + detail * 0.22;
      const i = (y * W + x) * 4;
      let r: number, g: number, b: number, roughV: number;
      const polar = lat > 0.86 - fbm(u, v, 3, 303, 6) * 0.06;
      if (polar) {
        // casquetes polares
        r = P.ice[0]; g = P.ice[1]; b = P.ice[2];
        roughV = 150;
      } else if (landT > 0.54) {
        // tierra firme: verde→desierto según ruido secundario
        const arid = fbm(u * 3 + 9, v * 3, 4, 404, 6);
        const elev = (landT - 0.54) / 0.46;
        if (arid > 0.56 && elev < 0.5) {
          r = P.desert[0]; g = P.desert[1]; b = P.desert[2];
        } else {
          r = mix(P.landGreen[0], P.landDark[0], elev);
          g = mix(P.landGreen[1], P.landDark[1], elev);
          b = mix(P.landGreen[2], P.landDark[2], elev);
        }
        roughV = 230;
      } else {
        // océano: profundidad variable
        const depth = landT / 0.54;
        r = mix(P.oceanShallow[0], P.oceanDeep[0], depth);
        g = mix(P.oceanShallow[1], P.oceanDeep[1], depth);
        b = mix(P.oceanShallow[2], P.oceanDeep[2], depth);
        roughV = 40; // agua muy especular
      }
      imgC.data[i] = r; imgC.data[i + 1] = g; imgC.data[i + 2] = b; imgC.data[i + 3] = 255;
      imgR.data[i] = roughV; imgR.data[i + 1] = roughV; imgR.data[i + 2] = roughV; imgR.data[i + 3] = 255;
    }
  }
  col.ctx.putImageData(imgC, 0, 0);
  rough.ctx.putImageData(imgR, 0, 0);
  return { color: col.canvas, roughness: rough.canvas };
}

/** Capa de nubes de la Tierra (RGBA con alfa transparente). */
function genNubes(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u * 1.6, v * 2.4, 6, 505, 4);
      const band = 0.55 + 0.45 * Math.sin(v * Math.PI * 3); // más nubes en medias latitudes
      const a = Math.max(0, (n - 0.52) * 3.2) * band;
      const i = (y * W + x) * 4;
      d[i] = 255; d[i + 1] = 255; d[i + 2] = 255;
      d[i + 3] = Math.min(255, a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Luces de ciudad: puntos cálidos concentrados en "tierra firme". */
function genLucesCiudad(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const continents = fbm(u, v, 6, 101, 3);
      const detail = fbm(u * 2, v * 2, 5, 202, 8);
      const landT = continents * 0.78 + detail * 0.22;
      const i = (y * W + x) * 4;
      let a = 0;
      if (landT > 0.56 && landT < 0.8) {
        // aglomerados: clusters de ruido alto
        const cluster = fbm(u * 8, v * 8, 3, 606, 16);
        if (cluster > 0.62 && hash2(x, y, 777) > 0.88) {
          a = (cluster - 0.62) * 6;
        }
      }
      d[i] = 255; d[i + 1] = 196; d[i + 2] = 120;
      d[i + 3] = Math.min(255, a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Marte: óxido, cañones oscuros y casquetes polares. */
function genMarte(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 6, 707, 5);
      const canyon = fbm(u * 2 + 4, v * 4, 4, 808, 10);
      let t = n;
      if (canyon > 0.6) t -= 0.28;
      const polar = lat > 0.9 - fbm(u, v, 3, 909, 5) * 0.05;
      const i = (y * W + x) * 4;
      if (polar) {
        d[i] = P.marsPolar[0]; d[i + 1] = P.marsPolar[1]; d[i + 2] = P.marsPolar[2];
      } else {
        d[i] = mix(P.marsDark[0], P.marsLight[0], t);
        d[i + 1] = mix(P.marsDark[1], P.marsLight[1], t);
        d[i + 2] = mix(P.marsDark[2], P.marsLight[2], t);
      }
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Júpiter: bandas turbulentas + Gran Mancha Roja. */
function genJupiter(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const grsU = 0.72; // longitud de la Gran Mancha Roja
  const grsV = 0.62; // latitud sur
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      // bandas: seno de latitud distorsionado por turbulencia
      const turb = fbm(u * 3, v * 6, 5, 111, 8);
      const band = Math.sin(v * 26 + turb * 3.2);
      let t = band * 0.5 + 0.5;
      // mezcla crema/marrón/herrumbre
      let r: number, g: number, b: number;
      if (t > 0.66) {
        r = P.jupWhite[0]; g = P.jupWhite[1]; b = P.jupWhite[2];
      } else if (t > 0.38) {
        r = P.jupCream[0]; g = P.jupCream[1]; b = P.jupCream[2];
      } else {
        r = mix(P.jupRust[0], P.jupBrown[0], t / 0.38);
        g = mix(P.jupRust[1], P.jupBrown[1], t / 0.38);
        b = mix(P.jupRust[2], P.jupBrown[2], t / 0.38);
      }
      // Gran Mancha Roja: elipse ovalada con remolino
      const du = Math.min(Math.abs(u - grsU), 1 - Math.abs(u - grsU)) / 0.09;
      const dv = (v - grsV) / 0.055;
      const grs = 1 - Math.min(1, du * du + dv * dv);
      if (grs > 0) {
        const swirl = fbm(u * 12, v * 12, 3, 121, 12);
        const rr = mix(r, 196, grs * (0.75 + swirl * 0.25));
        const gg = mix(g, 88, grs * 0.8);
        const bb = mix(b, 60, grs * 0.8);
        r = rr; g = gg; b = bb;
      }
      const i = (y * W + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Saturno: bandas doradas suaves. */
function genSaturno(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const turb = fbm(u * 2, v * 5, 4, 222, 6);
      const band = Math.sin(v * 18 + turb * 1.6) * 0.5 + 0.5;
      const t = band * 0.8 + turb * 0.2;
      const i = (y * W + x) * 4;
      if (t > 0.72) {
        d[i] = P.satPale[0]; d[i + 1] = P.satPale[1]; d[i + 2] = P.satPale[2];
      } else {
        d[i] = mix(P.satBand[0], P.satGold[0], t / 0.72);
        d[i + 1] = mix(P.satBand[1], P.satGold[1], t / 0.72);
        d[i + 2] = mix(P.satBand[2], P.satGold[2], t / 0.72);
      }
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Urano: cian uniforme con leves bandas. */
function genUrano(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const band = Math.sin(v * 10 + fbm(u, v, 3, 333, 4) * 2) * 0.5 + 0.5;
      const i = (y * W + x) * 4;
      d[i] = mix(P.uraCyan[0], P.uraLight[0], band * 0.6);
      d[i + 1] = mix(P.uraCyan[1], P.uraLight[1], band * 0.6);
      d[i + 2] = mix(P.uraCyan[2], P.uraLight[2], band * 0.6);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Neptuno: cobalto profundo con bandas y mancha oscura. */
function genNeptuno(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const turb = fbm(u * 2.5, v * 5, 5, 444, 7);
      const band = Math.sin(v * 14 + turb * 2.6) * 0.5 + 0.5;
      let r = mix(P.nepDark[0], P.nepCobalt[0], band);
      let g = mix(P.nepDark[1], P.nepCobalt[1], band);
      let b = mix(P.nepDark[2], P.nepCobalt[2], band);
      // mancha tormentosa oscura
      const du = Math.min(Math.abs(u - 0.3), 1 - Math.abs(u - 0.3)) / 0.07;
      const dv = (v - 0.42) / 0.05;
      const spot = 1 - Math.min(1, du * du + dv * dv);
      if (spot > 0) {
        r = mix(r, 24, spot * 0.8);
        g = mix(g, 36, spot * 0.8);
        b = mix(b, 110, spot * 0.8);
      }
      // nubes blancas brillantes
      const cloud = fbm(u * 6 + 2, v * 10, 3, 555, 14);
      if (cloud > 0.7) {
        const a = (cloud - 0.7) * 3;
        r = mix(r, P.nepWhite[0], a);
        g = mix(g, P.nepWhite[1], a);
        b = mix(b, P.nepWhite[2], a);
      }
      const i = (y * W + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Superficie rocosa genérica (lunas, asteroides grandes). */
function genRocoso(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 6, 666, 7);
      const crater = valueNoise(u * 18, v * 9, 888, 18);
      let t = n;
      if (crater > 0.84) t -= 0.3 * (crater - 0.84) / 0.16;
      const i = (y * W + x) * 4;
      d[i] = mix(P.rockyDark[0], P.rockyBase[0], Math.max(0, Math.min(1, t)));
      d[i + 1] = mix(P.rockyDark[1], P.rockyBase[1], Math.max(0, Math.min(1, t)));
      d[i + 2] = mix(P.rockyDark[2], P.rockyBase[2], Math.max(0, Math.min(1, t)));
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Superficie helada (Europa, Encélado, Titán, Tritón): grietas lineales. */
function genHelado(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 5, 999, 6);
      // grietas: líneas finas donde el ruido cruza un umbral
      const crackField = Math.abs(fbm(u * 3 + 1, v * 3, 4, 1111, 8) - 0.5);
      const crack = crackField < 0.012 ? 1 - crackField / 0.012 : 0;
      const i = (y * W + x) * 4;
      const t = 0.6 + n * 0.4;
      let r = mix(P.icyCrack[0], P.icyBright[0], t);
      let g = mix(P.icyCrack[1], P.icyBright[1], t);
      let b = mix(P.icyCrack[2], P.icyBright[2], t);
      if (crack > 0) {
        r = mix(r, 120, crack * 0.7);
        g = mix(g, 96, crack * 0.7);
        b = mix(b, 88, crack * 0.7);
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Ío: azufre amarillo/naranja con manchas volcánicas negras. */
function genVolcanico(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 6, 1212, 6);
      const blotch = fbm(u * 4 + 7, v * 4, 4, 1313, 10);
      const i = (y * W + x) * 4;
      let r: number, g: number, b: number;
      if (blotch > 0.68) {
        // mancha volcánica oscura
        r = 90; g = 60; b = 30;
      } else if (blotch > 0.6) {
        // anillo naranja alrededor
        r = P.volcanoOrange[0]; g = P.volcanoOrange[1]; b = P.volcanoOrange[2];
      } else {
        r = mix(P.volcanoBrown[0], P.volcanoYellow[0], n);
        g = mix(P.volcanoBrown[1], P.volcanoYellow[1], n);
        b = mix(P.volcanoBrown[2], P.volcanoYellow[2], n);
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Planeta enano helado/rocoso (Ceres, Plutón, Eris, Makemake). */
function genEnanoHielo(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 6, 1414, 6);
      const bright = fbm(u * 3, v * 3, 4, 1515, 9);
      const i = (y * W + x) * 4;
      const base = 0.45 + n * 0.55;
      d[i] = mix(96, 210, base) + bright * 20;
      d[i + 1] = mix(88, 204, base) + bright * 18;
      d[i + 2] = mix(84, 198, base) + bright * 16;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Núcleo de cometa: irregular, oscuro y polvoriento. */
function genNucleo(): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(W, H);
  const img = ctx.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u, v, 7, 1616, 8);
      const i = (y * W + x) * 4;
      d[i] = mix(P.nucleusDark[0], P.nucleusLight[0], n);
      d[i + 1] = mix(P.nucleusDark[1], P.nucleusLight[1], n);
      d[i + 2] = mix(P.nucleusDark[2], P.nucleusLight[2], n);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/* --------------------------------------------------------------------------
 * Texturas de anillos (banda 1D × filas)
 * ------------------------------------------------------------------------ */

/**
 * Anillos de Saturno: banda radial 1D con división de Cassini,
 * devuelta como textura 512×1 (u = radio). RGBA con alfa variable.
 */
function genAnillosSaturno(): HTMLCanvasElement {
  const N = 512;
  const { canvas, ctx } = createCanvas(N, 1);
  const img = ctx.createImageData(N, 1);
  for (let x = 0; x < N; x++) {
    const t = x / N; // 0 = borde interior, 1 = borde exterior
    // densidad base con anillos A, B, C
    let alpha = 0;
    let bright = 0.8;
    if (t > 0.05 && t < 0.24) {
      // anillo C: tenue
      alpha = 0.25 + 0.1 * Math.sin(t * 120);
      bright = 0.55;
    } else if (t >= 0.24 && t < 0.58) {
      // anillo B: brillante y denso
      alpha = 0.85 + 0.15 * Math.sin(t * 200);
      bright = 0.95;
    } else if (t >= 0.58 && t < 0.63) {
      // división de Cassini: hueco
      alpha = 0.04;
      bright = 0.4;
    } else if (t >= 0.63 && t < 0.88) {
      // anillo A
      alpha = 0.6 + 0.12 * Math.sin(t * 260);
      bright = 0.85;
      // división de Encke
      if (t > 0.8 && t < 0.815) alpha = 0.08;
    }
    // ruido fino de partículas
    const grain = hash2(x, 0, 4242);
    alpha *= 0.75 + grain * 0.5;
    alpha = Math.min(1, Math.max(0, alpha));
    const i = x * 4;
    img.data[i] = 226 * bright + grain * 14;
    img.data[i + 1] = 204 * bright + grain * 12;
    img.data[i + 2] = 168 * bright + grain * 10;
    img.data[i + 3] = alpha * 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Anillos finos de Urano: pocas partículas, muy tenues. */
function genAnillosUrano(): HTMLCanvasElement {
  const N = 512;
  const { canvas, ctx } = createCanvas(N, 1);
  const img = ctx.createImageData(N, 1);
  for (let x = 0; x < N; x++) {
    const t = x / N;
    let alpha = 0;
    if (t > 0.3 && t < 0.36 || t > 0.5 && t < 0.55 || t > 0.78 && t < 0.84) {
      alpha = 0.35 + hash2(x, 1, 8484) * 0.2;
    } else {
      alpha = hash2(x, 1, 8484) * 0.05;
    }
    const i = x * 4;
    img.data[i] = 170;
    img.data[i + 1] = 190;
    img.data[i + 2] = 200;
    img.data[i + 3] = alpha * 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/* --------------------------------------------------------------------------
 * Caché de texturas
 * ------------------------------------------------------------------------ */

const textureCache = new Map<string, THREE.Texture>();

function toTexture(canvas: HTMLCanvasElement, srgb = true): THREE.Texture {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Devuelve (y cachea) la textura de color de un tipo de superficie. */
export function getBodyTexture(kind: TextureKind): THREE.Texture {
  const cached = textureCache.get(kind);
  if (cached) return cached;
  let canvas: HTMLCanvasElement;
  switch (kind) {
    case 'mercurio': canvas = genMercurio(); break;
    case 'venus': canvas = genVenus(); break;
    case 'tierra': canvas = genTierra().color; break;
    case 'marte': canvas = genMarte(); break;
    case 'jupiter': canvas = genJupiter(); break;
    case 'saturno': canvas = genSaturno(); break;
    case 'urano': canvas = genUrano(); break;
    case 'neptuno': canvas = genNeptuno(); break;
    case 'rocoso': canvas = genRocoso(); break;
    case 'helado': canvas = genHelado(); break;
    case 'volcanico': canvas = genVolcanico(); break;
    case 'enano-hielo': canvas = genEnanoHielo(); break;
    case 'nucleo': canvas = genNucleo(); break;
  }
  const tex = toTexture(canvas);
  textureCache.set(kind, tex);
  return tex;
}

/** Mapa de rugosidad de la Tierra (océanos brillantes = especulares). */
export function getEarthRoughness(): THREE.Texture {
  const cached = textureCache.get('tierra-rough');
  if (cached) return cached;
  const tex = toTexture(genTierra().roughness, false);
  textureCache.set('tierra-rough', tex);
  return tex;
}

/** Textura de nubes RGBA para la capa independiente de la Tierra. */
export function getCloudTexture(): THREE.Texture {
  const cached = textureCache.get('nubes');
  if (cached) return cached;
  const tex = toTexture(genNubes());
  textureCache.set('nubes', tex);
  return tex;
}

/** Textura aditiva de luces de ciudad para el lado nocturno. */
export function getCityLightsTexture(): THREE.Texture {
  const cached = textureCache.get('luces');
  if (cached) return cached;
  const tex = toTexture(genLucesCiudad());
  textureCache.set('luces', tex);
  return tex;
}

/** Textura radial de los anillos de Saturno. */
export function getSaturnRingTexture(): THREE.Texture {
  const cached = textureCache.get('anillos-saturno');
  if (cached) return cached;
  const tex = toTexture(genAnillosSaturno());
  tex.wrapS = THREE.ClampToEdgeWrapping;
  textureCache.set('anillos-saturno', tex);
  return tex;
}

/** Textura radial de los anillos finos de Urano. */
export function getUranusRingTexture(): THREE.Texture {
  const cached = textureCache.get('anillos-urano');
  if (cached) return cached;
  const tex = toTexture(genAnillosUrano());
  tex.wrapS = THREE.ClampToEdgeWrapping;
  textureCache.set('anillos-urano', tex);
  return tex;
}

/** Libera la memoria de todas las texturas generadas. */
export function disposeAllTextures(): void {
  for (const tex of textureCache.values()) tex.dispose();
  textureCache.clear();
}

/* --------------------------------------------------------------------------
 * Shader del Sol: plasma animado + manchas + corona (Fresnel aditivo)
 * ------------------------------------------------------------------------ */

export const SUN_SURFACE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const SUN_SURFACE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  // --- ruido hash y value-noise 2D en GLSL ---
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 w = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p *= 2.1;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    // Coordenadas con envoltura horizontal para evitar la costura del polo
    vec2 p = vec2(vUv.x * 8.0, vUv.y * 4.0);
    float t = uTime * 0.05;

    // plasma en movimiento: dos capas de fBm desplazándose
    float plasma = fbm(p + vec2(t, -t * 0.6));
    plasma = plasma * 0.65 + fbm(p * 2.3 - vec2(t * 1.4, t * 0.3)) * 0.35;

    // gradiente temperatura centro-borde (limbo oscuro sutil)
    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
    float temp = plasma * 1.15 - rim * 0.28;

    // manchas solares: zonas frías pseudoaleatorias que evolucionan lento
    float spots = fbm(p * 1.6 + vec2(t * 0.13, 7.7));
    float spotMask = smoothstep(0.62, 0.75, spots);
    temp -= spotMask * 0.55;

    // paleta: rojo profundo → naranja → amarillo → blanco incandescente
    vec3 deep = vec3(0.55, 0.08, 0.0);
    vec3 orange = vec3(1.0, 0.42, 0.05);
    vec3 yellow = vec3(1.0, 0.78, 0.25);
    vec3 white = vec3(1.0, 0.98, 0.85);

    vec3 col = mix(deep, orange, smoothstep(0.05, 0.45, temp));
    col = mix(col, yellow, smoothstep(0.4, 0.75, temp));
    col = mix(col, white, smoothstep(0.72, 1.0, temp));

    // brillantez por encima de 1.0 para disparar el Bloom (threshold 1.1)
    col *= 1.9 + plasma * 0.9;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Halo de corona solar: Fresnel aditivo con pulsación lenta. */
export const SUN_CORONA_VERTEX = SUN_SURFACE_VERTEX;

export const SUN_CORONA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
    float pulse = 0.9 + 0.1 * sin(uTime * 0.8);
    float corona = pow(rim, 2.2) * pulse;
    vec3 col = mix(vec3(1.0, 0.55, 0.12), vec3(1.0, 0.85, 0.4), rim);
    gl_FragColor = vec4(col * corona * 1.6, corona);
  }
`;

/* --------------------------------------------------------------------------
 * Shader Fresnel de atmósferas planetarias
 * ------------------------------------------------------------------------ */

export const ATMO_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const ATMO_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
    float glow = pow(rim, 3.0) * uIntensity;
    gl_FragColor = vec4(uColor * glow, glow);
  }
`;

/**
 * Crea un ShaderMaterial de atmósfera (BackSide + Aditivo) listo para usar
 * en una esfera ligeramente mayor que el planeta.
 */
export function createAtmosphereMaterial(color: string, intensity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ATMO_VERTEX,
    fragmentShader: ATMO_FRAGMENT,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
    },
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

/** Crea el material de superficie del Sol (ShaderMaterial animado). */
export function createSunMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SUN_SURFACE_VERTEX,
    fragmentShader: SUN_SURFACE_FRAGMENT,
    uniforms: { uTime: { value: 0 } },
  });
}

/* --------------------------------------------------------------------------
 * Shader de anillos: textura radial + sombra proyectada por el planeta
 * ------------------------------------------------------------------------ */

export const RING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const RING_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSunDir;   // dirección (en el plano de los anillos) hacia el Sol
  uniform float uPlanetR; // radio del planeta en el mismo espacio
  varying vec2 vUv;
  varying vec3 vPos;
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.01) discard;
    // Sombra del planeta: el fragmento está a sombra si, proyectado
    // a lo largo del eje Sol→planeta, cae dentro de la esfera planetaria.
    float s = dot(vPos, uSunDir);
    float shadow = 0.0;
    if (s < 0.0) {
      vec3 perp = vPos - uSunDir * s;
      float d = length(perp);
      shadow = 1.0 - smoothstep(uPlanetR * 0.9, uPlanetR * 1.1, d);
    }
    vec3 col = tex.rgb * (1.0 - shadow * 0.85);
    gl_FragColor = vec4(col, tex.a);
  }
`

/**
 * Remapea las UV de una RingGeometry para que `u` sea la coordenada radial
 * (0 = borde interior, 1 = borde exterior): así la textura 1D de anillos
 * se mapea del centro hacia afuera.
 */
export function remapRingUv(geometry: THREE.RingGeometry, innerRadius: number, outerRadius: number): void {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    const t = (r - innerRadius) / (outerRadius - innerRadius);
    uv.setXY(i, Math.min(1, Math.max(0, t)), 0.5);
  }
  uv.needsUpdate = true;
}

/** Crea el material de anillos con sombra planetaria dinámica. */
export function createRingMaterial(map: THREE.Texture, planetRadius: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: RING_VERTEX,
    fragmentShader: RING_FRAGMENT,
    uniforms: {
      uMap: { value: map },
      uSunDir: { value: new THREE.Vector3(1, 0, 0) },
      uPlanetR: { value: planetRadius },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
}

/* --------------------------------------------------------------------------
 * Shader de luces de ciudad (solo lado nocturno de la Tierra)
 * ------------------------------------------------------------------------ */

export const NIGHT_LIGHTS_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

export const NIGHT_LIGHTS_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    // El Sol está en el origen del mundo: dirección al Sol = −posición.
    vec3 toSun = normalize(-vWorldPos);
    float day = dot(normalize(vWorldNormal), toSun);
    float night = 1.0 - smoothstep(-0.18, 0.12, day);
    if (night < 0.01) discard;
    gl_FragColor = vec4(tex.rgb * night * 1.6, tex.a * night);
  }
`

/** Crea el material aditivo de luces urbanas (visible solo de noche). */
export function createNightLightsMaterial(map: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: NIGHT_LIGHTS_VERTEX,
    fragmentShader: NIGHT_LIGHTS_FRAGMENT,
    uniforms: { uMap: { value: map } },
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

/* --------------------------------------------------------------------------
 * Shader de la cola del cometa (degadado aditivo, alejándose del Sol)
 * ------------------------------------------------------------------------ */

export const COMET_TAIL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const COMET_TAIL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uActivity; // 0 = lejos del Sol (cola débil), 1 = cerca (cola viva)
  varying vec2 vUv;
  void main() {
    // vUv.y = 0 en el núcleo, 1 en la punta de la cola
    float along = vUv.y;
    float fade = pow(1.0 - along, 1.6);
    // llamaradas suaves que viajan por la cola
    float flicker = 0.85 + 0.15 * sin(along * 24.0 - uTime * 2.4);
    float alpha = fade * uActivity * flicker * 0.85;
    vec3 near = vec3(0.75, 0.92, 1.0);
    vec3 far = vec3(0.35, 0.55, 1.0);
    vec3 col = mix(near, far, along) * (1.2 + uActivity);
    gl_FragColor = vec4(col, alpha);
  }
`

/** Crea el material aditivo de la cola del cometa. */
export function createCometTailMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: COMET_TAIL_VERTEX,
    fragmentShader: COMET_TAIL_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uActivity: { value: 0.5 },
    },
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

/** Crea el material de la corona solar. */
export function createCoronaMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SUN_CORONA_VERTEX,
    fragmentShader: SUN_CORONA_FRAGMENT,
    uniforms: { uTime: { value: 0 } },
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}