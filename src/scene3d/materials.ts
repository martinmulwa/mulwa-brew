/**
 * Mulwa Brews — Photographic PBR Materials, Procedural Studio Environment & Optical GLSL Shaders
 * 100% self-contained procedural textures & shaders (zero external asset URLs or 404 risks).
 */

import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeat = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeat !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom high-contrast beverage photography studio environment fed into PMREMGenerator.
 * Creates crisp dark negative-fill flanks, tall vertical scrim softboxes, overhead boom
 * diffuser, and a warm tabletop bounce card so crystal, ice, and brass gleam naturally.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#1c1411');

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const addPanel = (
    color: number,
    intensity: number,
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number]
  ) => {
    const c = new THREE.Color(color).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.scale.set(w, h, 1);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Primary tall warm-white vertical scrim softbox (camera-left) — classic bottle/glass strip reflection
  addPanel(0xfff4e4, 6.2, 1.35, 9.5, [-5.2, 2.2, 3.6], [0, 1.5, 0]);
  // Pinpoint crisp accent strip right beside left flag for double-edge crystal refraction gleam
  addPanel(0xffffff, 9.0, 0.34, 8.8, [-3.6, 2.1, 4.4], [0, 1.5, 0]);
  // Secondary cool-blue vertical rim softbox (camera-right back) for cool/warm cinematic contrast
  addPanel(0xdeecff, 4.8, 1.25, 8.8, [5.8, 2.6, -2.4], [0, 1.5, 0]);
  // Subtle right front fill strip so glass rim never disappears
  addPanel(0xfff1e2, 2.3, 0.9, 7.2, [5.2, 1.8, 3.8], [0, 1.5, 0]);
  // Overhead diffused boom panel — lights liquid meniscus, foam head, lime slices, and brass rim
  addPanel(0xfffaf2, 3.8, 7.5, 4.8, [-0.6, 7.6, 1.0], [0, 1.2, 0]);
  // Rear backlight diffuser punching vibrant color through translucent ruby/violet/amber/emerald liquid
  addPanel(0xfff7ed, 3.2, 5.2, 5.6, [0, 2.4, -7.2], [0, 1.6, 0]);
  // Warm amber bounce floor card under table horizon
  addPanel(0x523424, 1.1, 14, 14, [0, -3.4, 0], [0, 1.0, 0]);
  // Deep negative-fill flags (create dark razor-sharp refraction contours on glass walls)
  addPanel(0x0b0605, 1.0, 4.8, 9.5, [-6.8, 1.8, -1.8], [0, 1.5, 0]);
  addPanel(0x0d0806, 1.0, 4.4, 9.5, [6.8, 1.8, 0.5], [0, 1.5, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromScene(envScene, 0.025);

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      (obj.material as THREE.Material).dispose();
    }
  });
  panelGeo.dispose();
  pmrem.dispose();

  return envTarget;
}

/**
 * Generates high-resolution honed dark travertine/basalt maps (color, roughness, bump)
 * for the grounded bar coaster pedestal.
 */
export function createPlinthTextures(maxAnisotropy: number) {
  const size = 512;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cRough, ctxR] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  ctxC.fillStyle = '#241814';
  ctxC.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#c2c2c2';
  ctxR.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  // Fine radial slate lathe polish rings
  for (let r = 6; r < size * 0.52; r += 2) {
    const shade = 30 + Math.round(Math.sin(r * 0.17) * 5 + Math.cos(r * 0.07) * 4);
    ctxC.strokeStyle = `rgba(${shade + 10}, ${shade + 2}, ${shade - 3}, 0.22)`;
    ctxC.lineWidth = 1.4;
    ctxC.beginPath();
    ctxC.arc(cx, cy, r, 0, Math.PI * 2);
    ctxC.stroke();
  }

  // Organic mineral veins drifting across the honed dark travertine slab
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let v = 0; v < 26; v++) {
    ctxC.beginPath();
    ctxB.beginPath();
    ctxR.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctxC.moveTo(x, y);
    ctxB.moveTo(x, y);
    ctxR.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (rand() - 0.35) * 65;
      y += (rand() - 0.5) * 40;
      ctxC.lineTo(x, y);
      ctxB.lineTo(x, y);
      ctxR.lineTo(x, y);
    }
    const warm = rand() > 0.45;
    ctxC.strokeStyle = warm ? 'rgba(136, 102, 78, 0.16)' : 'rgba(12, 6, 4, 0.25)';
    ctxC.lineWidth = 1.0 + rand() * 3.0;
    ctxC.stroke();
    ctxB.strokeStyle = warm ? 'rgba(105, 105, 105, 0.28)' : 'rgba(155, 155, 155, 0.25)';
    ctxB.lineWidth = 1.5;
    ctxB.stroke();
    ctxR.strokeStyle = warm ? 'rgba(165, 165, 165, 0.22)' : 'rgba(225, 225, 225, 0.22)';
    ctxR.lineWidth = 2.0;
    ctxR.stroke();
  }

  // Natural micro-grain & subtle wet stone specular flecking
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 0.7 + rand() * 1.9;
    const light = rand() > 0.5;
    ctxC.fillStyle = light ? 'rgba(148, 118, 98, 0.11)' : 'rgba(10, 5, 3, 0.24)';
    ctxC.fillRect(x, y, s, s);
    ctxR.fillStyle = light ? 'rgba(140, 140, 140, 0.24)' : 'rgba(235, 235, 235, 0.22)';
    ctxR.fillRect(x, y, s, s);
    ctxB.fillStyle = light ? 'rgba(160, 160, 160, 0.22)' : 'rgba(90, 90, 90, 0.22)';
    ctxB.fillRect(x, y, s, s);
  }

  // Subtle wet ring condensation sheen around glass footprint
  const dampGrad = ctxR.createRadialGradient(cx, cy, size * 0.18, cx, cy, size * 0.34);
  dampGrad.addColorStop(0, 'rgba(65, 65, 65, 0.35)');
  dampGrad.addColorStop(0.55, 'rgba(42, 42, 42, 0.52)');
  dampGrad.addColorStop(1, 'rgba(200, 200, 200, 0.0)');
  ctxR.fillStyle = dampGrad;
  ctxR.fillRect(0, 0, size, size);

  return {
    colorMap: finalizeTexture(cCol, true, maxAnisotropy),
    roughnessMap: finalizeTexture(cRough, false, maxAnisotropy),
    bumpMap: finalizeTexture(cBump, false, maxAnisotropy),
  };
}

/**
 * Brushed metal anisotropy-feel bump texture for the jigger, brass inlay collar, and bar spoon.
 */
export function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < size; y++) {
    const shade = 104 + Math.round(rand() * 48);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 1);
  }
  return finalizeTexture(canvas, false, maxAnisotropy);
}

/**
 * Generates crisp soft radial contact shadow texture placed beneath the glass & plinth.
 */
export function createContactShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.03, size / 2, size / 2, size * 0.49);
  g.addColorStop(0, 'rgba(18, 6, 3, 0.72)');
  g.addColorStop(0.28, 'rgba(22, 8, 4, 0.42)');
  g.addColorStop(0.58, 'rgba(28, 10, 5, 0.14)');
  g.addColorStop(1, 'rgba(28, 10, 5, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, true, maxAnisotropy);
}

/**
 * Soft optical out-of-focus bokeh disc texture (replaces crisp pixel-dot dust motes).
 */
export function createBokehTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, size * 0.05, c, c, size * 0.48);
  g.addColorStop(0, 'rgba(255, 250, 240, 0.35)');
  g.addColorStop(0.68, 'rgba(255, 248, 232, 0.22)');
  g.addColorStop(0.86, 'rgba(255, 255, 246, 0.44)'); // faint optical aperture ring edge
  g.addColorStop(1, 'rgba(255, 255, 246, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, true, maxAnisotropy);
}

/**
 * Generates high-detail micro-bubble aquafaba foam color & bump textures with delicate
 * crimson hibiscus reduction swirl drops for the Hibiscus Sour cocktail head.
 */
export function createFoamTextures(maxAnisotropy: number) {
  const size = 512;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  const cx = size / 2;
  const cy = size / 2;

  const baseG = ctxC.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.5);
  baseG.addColorStop(0, '#fdf6ee');
  baseG.addColorStop(0.75, '#f6e8dc');
  baseG.addColorStop(1, '#e8c4be'); // delicate blush bleed at glass wall edge
  ctxC.fillStyle = baseG;
  ctxC.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  let seed = 2027;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Thousands of microscopic silky aquafaba foam cells
  for (let i = 0; i < 4800; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * size * 0.48;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    const r = 0.8 + rand() * 3.8 * (rand() > 0.9 ? 1.8 : 0.7);
    ctxC.beginPath();
    ctxC.arc(x, y, r, 0, Math.PI * 2);
    ctxC.strokeStyle = rand() > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(218,195,180,0.34)';
    ctxC.lineWidth = 0.7;
    ctxC.stroke();

    ctxB.beginPath();
    ctxB.arc(x, y, r, 0, Math.PI * 2);
    ctxB.fillStyle = rand() > 0.5 ? 'rgba(65,65,65,0.55)' : 'rgba(210,210,210,0.35)';
    ctxB.fill();
  }

  // Artisan crimson hibiscus bitters swirl arc across the creamy foam top
  ctxC.save();
  ctxC.strokeStyle = 'rgba(138, 14, 38, 0.72)';
  ctxC.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    const ang = -0.9 + k * 0.42;
    const r0 = size * 0.14;
    const x = cx + Math.cos(ang) * r0;
    const y = cy + Math.sin(ang) * r0;
    const dotR = 3.5 + (k % 2) * 2.5;
    ctxC.beginPath();
    ctxC.ellipse(x, y, dotR * 1.4, dotR * 0.7, ang + 1.1, 0, Math.PI * 2);
    ctxC.fillStyle = k % 2 === 0 ? 'rgba(148, 16, 40, 0.78)' : 'rgba(176, 36, 58, 0.65)';
    ctxC.fill();
  }
  ctxC.restore();

  return {
    colorMap: finalizeTexture(cCol, true, maxAnisotropy),
    bumpMap: finalizeTexture(cBump, false, maxAnisotropy),
  };
}

/**
 * Generates radial citrus wheel color + bump textures (dehydrated lime, charred lime, lemon, fresh lime).
 */
export function createCitrusTextures(
  kind: 'dehydrated-lime' | 'charred-lime' | 'lemon' | 'fresh-lime',
  maxAnisotropy: number
) {
  const size = 512;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.48;

  const palettes = {
    'dehydrated-lime': { peel: '#58491e', pith: '#d4c388', pulp: '#c4962c', pulp2: '#805a10', center: '#e3d59c', char: false },
    'charred-lime': { peel: '#1d160e', pith: '#bfa668', pulp: '#8ea824', pulp2: '#4d6610', center: '#d1be82', char: true },
    lemon: { peel: '#dbb318', pith: '#f7efd2', pulp: '#edd038', pulp2: '#c99c18', center: '#fbf6e0', char: false },
    'fresh-lime': { peel: '#1e5c1e', pith: '#dceac2', pulp: '#82c83a', pulp2: '#468218', center: '#eaf5d2', char: false },
  }[kind];

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Outer rind with oil gland dimples
  ctxC.beginPath();
  ctxC.arc(cx, cy, R, 0, Math.PI * 2);
  ctxC.fillStyle = palettes.peel;
  ctxC.fill();

  let seed = 5113;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  if (palettes.char) {
    for (let i = 0; i < 42; i++) {
      const a = rand() * Math.PI * 2;
      const rad = R * (0.86 + rand() * 0.14);
      ctxC.beginPath();
      ctxC.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 4 + rand() * 9, 0, Math.PI * 2);
      ctxC.fillStyle = rand() > 0.35 ? 'rgba(12, 8, 5, 0.72)' : 'rgba(166, 98, 22, 0.42)';
      ctxC.fill();
    }
  }

  // White pith layer
  ctxC.beginPath();
  ctxC.arc(cx, cy, R * 0.89, 0, Math.PI * 2);
  ctxC.fillStyle = palettes.pith;
  ctxC.fill();
  ctxB.beginPath();
  ctxB.arc(cx, cy, R * 0.89, 0, Math.PI * 2);
  ctxB.fillStyle = '#c8c8c8';
  ctxB.fill();

  // Translucent juicy citrus segments with raised glossy vesicles
  const segs = 10;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2 + 0.045;
    const a1 = ((i + 1) / segs) * Math.PI * 2 - 0.045;
    const g = ctxC.createRadialGradient(cx, cy, R * 0.08, cx, cy, R * 0.83);
    g.addColorStop(0, palettes.pulp);
    g.addColorStop(0.65, palettes.pulp2);
    g.addColorStop(1, palettes.pulp);
    ctxC.beginPath();
    ctxC.moveTo(cx, cy);
    ctxC.arc(cx, cy, R * 0.83, a0, a1);
    ctxC.closePath();
    ctxC.fillStyle = g;
    ctxC.fill();

    ctxB.beginPath();
    ctxB.moveTo(cx, cy);
    ctxB.arc(cx, cy, R * 0.83, a0, a1);
    ctxB.closePath();
    ctxB.fillStyle = '#525252';
    ctxB.fill();

    ctxC.save();
    ctxC.clip();
    const mid = (a0 + a1) * 0.5;
    for (let k = 0; k < 14; k++) {
      const dist = R * (0.20 + rand() * 0.58);
      const jitterA = mid + (rand() - 0.5) * (a1 - a0) * 0.82;
      ctxC.beginPath();
      ctxC.ellipse(
        cx + Math.cos(jitterA) * dist,
        cy + Math.sin(jitterA) * dist,
        14 + rand() * 14,
        3.2 + rand() * 2.8,
        jitterA,
        0,
        Math.PI * 2
      );
      ctxC.fillStyle = rand() > 0.3 ? 'rgba(255,255,220,0.28)' : 'rgba(255,255,255,0.42)';
      ctxC.fill();
    }
    ctxC.restore();

    // Recessed glossy pulp bump lines
    ctxB.save();
    ctxB.beginPath();
    ctxB.moveTo(cx, cy);
    ctxB.arc(cx, cy, R * 0.83, a0, a1);
    ctxB.closePath();
    ctxB.clip();
    ctxB.strokeStyle = 'rgba(215,215,215,0.5)';
    ctxB.lineWidth = 2.4;
    for (let k = 0; k < 8; k++) {
      const rV = R * (0.24 + k * 0.08);
      ctxB.beginPath();
      ctxB.arc(cx, cy, rV, a0, a1);
      ctxB.stroke();
    }
    ctxB.restore();
  }

  // Soft pith star center
  ctxC.beginPath();
  ctxC.arc(cx, cy, R * 0.11, 0, Math.PI * 2);
  ctxC.fillStyle = palettes.center;
  ctxC.fill();

  return {
    colorMap: finalizeTexture(cCol, true, maxAnisotropy),
    bumpMap: finalizeTexture(cBump, false, maxAnisotropy),
  };
}

/**
 * Generates veined botanical hibiscus petal color + bump textures.
 */
export function createPetalTextures(maxAnisotropy: number) {
  const size = 256;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  const g = ctxC.createLinearGradient(0, size, 0, 0);
  g.addColorStop(0, '#2a0208');
  g.addColorStop(0.28, '#5f0518');
  g.addColorStop(0.75, '#9d102c');
  g.addColorStop(1, '#cf3050');
  ctxC.fillStyle = g;
  ctxC.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  ctxC.strokeStyle = 'rgba(34, 2, 9, 0.45)';
  ctxC.lineWidth = 2.2;
  ctxB.strokeStyle = '#bcbcbc';
  ctxB.lineWidth = 3.0;
  for (let i = -7; i <= 7; i++) {
    ctxC.beginPath();
    ctxC.moveTo(size * 0.5, size);
    ctxC.quadraticCurveTo(size * 0.5 + i * 14, size * 0.52, size * 0.5 + i * 28, 0);
    ctxC.stroke();

    ctxB.beginPath();
    ctxB.moveTo(size * 0.5, size);
    ctxB.quadraticCurveTo(size * 0.5 + i * 14, size * 0.52, size * 0.5 + i * 28, 0);
    ctxB.stroke();
  }
  return {
    colorMap: finalizeTexture(cCol, true, maxAnisotropy),
    bumpMap: finalizeTexture(cBump, false, maxAnisotropy),
  };
}

/**
 * Generates realistic veined fresh spearmint leaf color + bump textures.
 */
export function createMintLeafTextures(maxAnisotropy: number) {
  const size = 256;
  const [cCol, ctxC] = makeCanvas(size, size);
  const [cBump, ctxB] = makeCanvas(size, size);

  const g = ctxC.createLinearGradient(0, size, 0, 0);
  g.addColorStop(0, '#184b20');
  g.addColorStop(0.5, '#2b7a35');
  g.addColorStop(1, '#4ca044');
  ctxC.fillStyle = g;
  ctxC.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Central midrib
  ctxC.strokeStyle = 'rgba(138, 198, 112, 0.72)';
  ctxC.lineWidth = 5;
  ctxC.beginPath();
  ctxC.moveTo(size * 0.5, size);
  ctxC.lineTo(size * 0.5, 0);
  ctxC.stroke();

  ctxB.strokeStyle = '#d6d6d6';
  ctxB.lineWidth = 7;
  ctxB.beginPath();
  ctxB.moveTo(size * 0.5, size);
  ctxB.lineTo(size * 0.5, 0);
  ctxB.stroke();

  // Herringbone lateral veins
  for (let i = 1; i <= 8; i++) {
    const y0 = size - (i / 9) * size;
    const y1 = y0 - 26;
    for (const dir of [-1, 1]) {
      ctxC.strokeStyle = 'rgba(128, 186, 102, 0.48)';
      ctxC.lineWidth = 2.2;
      ctxC.beginPath();
      ctxC.moveTo(size * 0.5, y0);
      ctxC.quadraticCurveTo(size * 0.5 + dir * 56, y0 - 4, size * 0.5 + dir * 116, y1);
      ctxC.stroke();

      ctxB.strokeStyle = '#404040';
      ctxB.lineWidth = 3.5;
      ctxB.beginPath();
      ctxB.moveTo(size * 0.5, y0);
      ctxB.quadraticCurveTo(size * 0.5 + dir * 56, y0 - 4, size * 0.5 + dir * 116, y1);
      ctxB.stroke();
    }
  }

  return {
    colorMap: finalizeTexture(cCol, true, maxAnisotropy),
    bumpMap: finalizeTexture(cBump, false, maxAnisotropy),
  };
}

/**
 * Optical Fresnel + Total-Internal-Reflection crystal glass rim shader.
 * Produces crisp studio scrim ribbons, razor-sharp dark refraction walls (the secret
 * to realistic glass photography on bright backdrops!), and live drink color bounce light
 * inside the stem and heavy bottom glass slab as the drink fills!
 */
export function createGlassFresnelRimMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uRimColor: { value: new THREE.Color('#fffdfb') },
      uLiquidColor: { value: new THREE.Color('#a8122b') },
      uFillRatio: { value: 0.0 },
      uBottomY: { value: 0.32 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uRimColor;
      uniform vec3 uLiquidColor;
      uniform float uFillRatio;
      uniform float uBottomY;
      uniform float uIntensity;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;

      void main() {
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(vViewDirW);
        float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);

        // Razor-sharp Total Internal Reflection dark outer edge (makes real glass pop!)
        float darkWall = smoothstep(0.38, 0.06, ndotv) * 0.34;
        float razorRim = pow(1.0 - ndotv, 5.8) * 0.88;

        // True tall vertical studio scrim softbox ribbons (stretch seamlessly top-to-bottom on glass walls!)
        vec3 rDir = normalize(reflect(-v, n));
        float horizGate = smoothstep(0.18, 0.65, 1.0 - abs(n.y));
        float stripL1 = smoothstep(0.968, 0.996, dot(normalize(vec2(rDir.x, rDir.z)), normalize(vec2(-0.74, 0.67)))) * 0.46 * horizGate;
        float stripL2 = smoothstep(0.985, 0.998, dot(normalize(vec2(rDir.x, rDir.z)), normalize(vec2(-0.46, 0.89)))) * 0.26 * horizGate;
        float stripR  = smoothstep(0.972, 0.997, dot(normalize(vec2(rDir.x, rDir.z)), normalize(vec2(0.84, 0.54)))) * 0.32 * horizGate;

        // Top drinking lip crisp overhead gleam
        float lipSpec = pow(max(0.0, n.y), 14.0) * 0.58;

        // Optical drink color bounce transmitted down into thick bottom base & stem!
        float stemMask = smoothstep(uBottomY + 0.14, uBottomY - 0.12, vLocalPos.y);
        float stemCenter = smoothstep(0.32, 0.02, length(vLocalPos.xz));
        float colorBounce = stemMask * (0.28 + stemCenter * 0.42) * uFillRatio * (1.0 - ndotv * 0.45);

        float specTotal = clamp(stripL1 + stripL2 + stripR + lipSpec + razorRim * 0.62, 0.0, 1.0);
        // Clean premultiply-free color weighting: NEVER wrap bright highlights in dark rings!
        vec3 glassDark = vec3(0.10, 0.04, 0.03);
        float darkW = darkWall * (1.0 - specTotal);
        float bounceW = colorBounce * 0.42 * (1.0 - specTotal * 0.6);
        float totalA = clamp((darkW + specTotal + bounceW) * uIntensity, 0.0, 0.92);

        vec3 col = (glassDark * darkW + uRimColor * specTotal + (uLiquidColor * 1.18) * bounceW) / max(0.001, darkW + specTotal + bounceW);
        gl_FragColor = vec4(col, totalA);
      }
    `,
  });
}

/**
 * Ultra-clear sculpted crystal glass base shell (low opacity on software GL so saturated
 * liquids and sparkling ice cubes shine through unclouded).
 */
export function createCrystalGlassMaterial(isSoftwareGl: boolean): THREE.MeshPhysicalMaterial {
  if (isSoftwareGl) {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f4f7fa'),
      metalness: 0.0,
      roughness: 0.02,
      transparent: true,
      opacity: 0.07,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.85,
      specularIntensity: 1.0,
      reflectivity: 1.0,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }

  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    metalness: 0.0,
    roughness: 0.02,
    transmission: 0.95,
    ior: 1.54,
    thickness: 0.18,
    transparent: true,
    opacity: 0.98,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    envMapIntensity: 1.7,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

/**
 * Custom Optical Crystal Ice GLSL Shader — replaces milky frosted white cubes & wireframe lines!
 * Real submerged hand-cut ice is nearly transparent with jewel-tinted internal refraction,
 * delicate frozen micro-fracture veins, crisp wet bevel highlights, and sparkling studio rim glints.
 */
export function createCrystalIceShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uLiquidColor: { value: new THREE.Color('#a8122b') },
      uSubmerged: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uLiquidColor;
      uniform float uSubmerged;
      uniform float uTime;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(
            mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
            mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
            f.y
          ),
          mix(
            mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
            mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
            f.y
          ),
          f.z
        );
      }

      void main() {
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(vViewDirW);
        float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);

        // Razor-sharp wet bevel Fresnel rim
        float fresnel = pow(1.0 - ndotv, 2.8);
        float innerRim = pow(1.0 - ndotv, 1.3);

        // Subtle internal frozen fracture / micro-bubble vein structure (zero white tofu!)
        float n1 = noise3(vLocalPos * 12.5 + vec3(0.4, 1.2, 0.8));
        float n2 = noise3(vLocalPos * 26.0 - vec3(1.1, 0.5, 1.7));
        float vein = smoothstep(0.66, 0.90, abs(n1 - 0.5) * 2.0 + (n2 - 0.5) * 0.45);
        float cloudCore = smoothstep(0.28, 0.04, length(vLocalPos)) * (0.28 + n2 * 0.25);

        // Multi-directional wet crystal specular glints matching studio scrim softboxes
        vec3 keyDir = normalize(vec3(-0.68, 0.62, 0.40));
        vec3 rimDir = normalize(vec3(0.76, 0.46, -0.45));
        float specKey = pow(max(0.0, dot(reflect(-keyDir, n), v)), 92.0) * 1.45;
        float specRim = pow(max(0.0, dot(reflect(-rimDir, n), v)), 64.0) * 0.95;
        float topGlint = smoothstep(0.68, 0.98, n.y) * 0.36;

        // Dry ice = crisp cool sky-glass; Submerged ice = deeply tinted dark jewel core + bright white edges!
        vec3 dryCore = vec3(0.84, 0.92, 0.98);
        vec3 subCore = mix(uLiquidColor * 0.42, vec3(0.95, 0.98, 1.0), 0.16);
        vec3 coreCol = mix(dryCore, subCore, uSubmerged);

        // Bright dark/light optical refraction facets
        float darkFacet = smoothstep(0.55, 0.15, ndotv) * (1.0 - fresnel) * 0.28;
        vec3 col = mix(coreCol, vec3(0.08, 0.04, 0.04), darkFacet * uSubmerged);
        col = mix(col, vec3(0.96, 0.99, 1.0), clamp(fresnel * 0.88 + vein * 0.42 + cloudCore * 0.48 + topGlint, 0.0, 1.0));
        col += vec3(1.0, 0.98, 0.94) * (specKey + specRim);

        float baseAlpha = mix(0.32, 0.22, uSubmerged);
        float alpha = clamp(baseAlpha + innerRim * 0.24 + fresnel * 0.66 + vein * 0.28 + cloudCore * 0.22 + specKey * 0.8 + specRim * 0.6, 0.18, 0.94);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Volumetric Beer-Lambert Liquid GLSL Shader:
 * Continuous world-local normalized height `vNormY` (zero wrapped-Lathe seams!),
 * luminous backlit subsurface scattering core, swirling botanical stratification,
 * dark optical wall edges, crisp multi-lobe studio meniscus reflections, and bright rim line.
 */
export function createLiquidShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uBottomColor: { value: new THREE.Color('#6d0718') },
      uTopColor: { value: new THREE.Color('#e98982') },
      uMixedColor: { value: new THREE.Color('#a8122b') },
      uMixBlend: { value: 0.0 },
      uVortex: { value: 0.0 },
      uTime: { value: 0.0 },
      uPourImpact: { value: 0.0 },
      uFillRatio: { value: 0.0 },
      uBottomY: { value: 0.34 },
      uTopY: { value: 1.88 },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;
      varying float vNormY;
      uniform float uTime;
      uniform float uVortex;
      uniform float uPourImpact;
      uniform float uBottomY;
      uniform float uTopY;

      void main() {
        vec3 pos = position;
        float normY = clamp((pos.y - uBottomY) / max(0.05, uTopY - uBottomY), 0.0, 1.0);
        float topMask = smoothstep(0.86, 1.0, normY);
        float angle = atan(pos.z, pos.x);
        float r = length(pos.xz);

        // Live meniscus ripple from pour stream impact & spiral swirl during mixing
        float impactWave = sin(r * 22.0 - uTime * 11.0) * 0.022 * uPourImpact * smoothstep(0.95, 0.0, r);
        float swirlWave = sin(angle * 3.0 - uTime * 6.8 + r * 6.2) * 0.026 * uVortex;
        float dip = -pow(max(0.0, 1.0 - r * 1.55), 1.65) * 0.09 * uVortex;
        pos.y += (impactWave + swirlWave + dip) * topMask;

        vNormY = normY;
        vLocalPos = pos;
        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uBottomColor;
      uniform vec3 uTopColor;
      uniform vec3 uMixedColor;
      uniform float uMixBlend;
      uniform float uVortex;
      uniform float uTime;
      uniform float uPourImpact;

      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;
      varying float vNormY;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(vViewDirW);
        float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.8);

        float angle = atan(vLocalPos.z, vLocalPos.x);
        float swirlCoord = angle * 2.2 + vNormY * 5.0 - uTime * (0.9 + uVortex * 4.2);
        float turb = noise(vec2(swirlCoord, vNormY * 5.6 - uTime * 0.45));
        float turb2 = noise(vec2(swirlCoord * 2.1 - uTime * 0.9, vNormY * 9.2));
        float swirlPattern = (turb * 0.60 + turb2 * 0.40 - 0.5);

        // Seamless vertical botanical stratification using continuous vNormY
        float bandDistort = swirlPattern * (0.14 + uPourImpact * 0.28 + uVortex * 0.48);
        float layerT = smoothstep(0.20, 0.80, vNormY + bandDistort);
        vec3 stratified = mix(uBottomColor, uTopColor, layerT);

        // Rich silky swirl ribbons merging bottom syrup into unified hue
        float ribbon = smoothstep(0.22, 0.82, sin(swirlCoord * 1.6 + vNormY * 7.5) * 0.5 + 0.5);
        vec3 mixingCol = mix(stratified, uMixedColor, clamp(uMixBlend * 0.88 + uVortex * 0.26 * ribbon, 0.0, 1.0));
        vec3 baseCol = mix(mixingCol, uMixedColor, smoothstep(0.75, 1.0, uMixBlend));

        // Beer-Lambert volumetric thickness & dramatic backlit subsurface scattering core!
        float sssCore = pow(ndotv, 1.35) * smoothstep(0.05, 0.72, vNormY);
        float causticVein = smoothstep(0.54, 0.90, noise(vec2(angle * 3.8 + uTime * 0.5, vNormY * 6.0 - uTime * 0.35))) * 0.16;
        float edgeVelvet = mix(0.38, 1.02, pow(ndotv, 0.78)); // dark juicy refraction edge!
        float vertDepth = mix(0.68, 1.24, smoothstep(0.0, 0.92, vNormY));

        vec3 lit = baseCol * vertDepth * edgeVelvet;
        // Punch warm backlit glow right through the translucent jewel center
        lit += baseCol * (0.38 * sssCore + causticVein);

        // Luminous top-surface specular & delicate wet meniscus highlight ring
        float isTopFace = smoothstep(0.52, 0.94, n.y);
        vec3 keyDir = normalize(vec3(-0.66, 0.60, 0.45));
        vec3 fillDir = normalize(vec3(0.78, 0.38, 0.48));
        float specKey = pow(max(dot(n, normalize(keyDir + v)), 0.0), 72.0) * 0.88;
        float specFill = pow(max(dot(n, normalize(fillDir + v)), 0.0), 38.0) * 0.32;
        float meniscusLine = smoothstep(0.955, 0.996, vNormY) * (1.0 - isTopFace * 0.5) * 0.62;
        float rimGlow = fresnel * 0.24 * (1.0 - isTopFace);
        vec3 topSheenCol = vec3(1.0, 0.97, 0.92) * (specKey + specFill + rimGlow + meniscusLine + isTopFace * 0.10);

        vec3 finalRgb = lit + topSheenCol;

        // Clearer backlit center reveals glinting submerged crystal ice cubes cleanly!
        float alpha = clamp(0.76 + (1.0 - sssCore) * 0.14 + fresnel * 0.12 + (1.0 - vNormY) * 0.06, 0.72, 0.96);
        gl_FragColor = vec4(finalRgb, alpha);
      }
    `,
  });
}

/**
 * Glossy flowing molten liquid pour stream shader with silky highlight ribbons & core depth.
 */
export function createStreamShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color('#9c0c24') },
      uTime: { value: 0.0 },
      uOpacity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float ripple = sin(uv.x * 28.0 - uTime * 26.0) * 0.0055;
        pos += normal * ripple;
        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      void main() {
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(vViewDirW);
        float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.2);
        float streak = smoothstep(0.28, 0.92, sin(vUv.x * 42.0 - uTime * 32.0) * 0.5 + 0.5);
        float edgeFade = smoothstep(0.0, 0.04, vUv.x) * (1.0 - smoothstep(0.93, 1.0, vUv.x));
        vec3 col = mix(uColor * 0.65, uColor * 1.48 + vec3(0.62, 0.48, 0.42), streak * 0.38 + fresnel * 0.72);
        vec3 spec = vec3(1.0, 0.96, 0.92) * pow(max(0.0, dot(reflect(normalize(vec3(-0.65, 0.55, 0.52)), n), v)), 44.0) * 0.65;
        float a = clamp(uOpacity * edgeFade * (0.86 + fresnel * 0.14), 0.0, 0.97);
        gl_FragColor = vec4(col + spec, a);
      }
    `,
  });
}

/**
 * Animated refractive caustic light projection shader painted across the honed stone coaster
 * and tabletop beside the glass away from the studio key light.
 */
export function createCausticShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uColor: { value: new THREE.Color('#a8122b') },
      uStrength: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        // Offset elongated oval caustic fan away from upper-left key light toward lower-right
        vec2 p = (vUv - vec2(0.50, 0.48)) * vec2(1.65, 2.25);
        float d = length(p);
        float ang = atan(p.y, p.x);

        float rays = pow(sin(ang * 5.0 + uTime * 1.1) * 0.5 + 0.5, 2.2) * 0.45
                   + pow(sin(ang * 9.0 - uTime * 0.8) * 0.5 + 0.5, 2.6) * 0.35;
        float rings = smoothstep(0.18, 0.65, sin(d * 18.0 - uTime * 2.0) * 0.5 + 0.5);
        float falloff = smoothstep(0.84, 0.16, d) * smoothstep(0.02, 0.16, d);
        float corePool = smoothstep(0.58, 0.0, d) * 0.50;

        float intensity = (corePool + rays * rings * 0.90) * falloff * uStrength;
        // Luminous bright refractive light so caustics shimmer warmly on both dark stone & pastel tabletop!
        vec3 luminous = mix(uColor * 1.35 + vec3(0.42, 0.36, 0.32), vec3(1.0, 0.97, 0.90), smoothstep(0.28, 0.85, intensity) * 0.62);
        gl_FragColor = vec4(luminous, clamp(intensity * 0.42, 0.0, 0.52));
      }
    `,
  });
}

/**
 * Subtle studio cyclorama backlight halo behind the hero glass (gives magazine-cover depth
 * while harmonizing seamlessly with each drink's warm pastel backdrop and dark espresso UI ink).
 */
export function createBackdropHaloMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color('#fff5e6') },
      uTint: { value: new THREE.Color('#a8122b') },
      uFillRatio: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uTint;
      uniform float uFillRatio;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        vec2 p = (vUv - vec2(0.5, 0.5)) * vec2(1.15, 1.0);
        float d = length(p);
        float halo = pow(max(0.0, 1.0 - d * 1.95), 2.2);
        float tintRing = smoothstep(0.52, 0.12, d) * 0.12 * uFillRatio;
        vec3 col = mix(uColor, uTint * 1.3 + vec3(0.45), tintRing);
        float grain = (hash(vUv * 720.0) - 0.5) * 0.015;
        gl_FragColor = vec4(col + grain, clamp(halo * 0.44 + tintRing * 0.35, 0.0, 0.52));
      }
    `,
  });
}

/**
 * Silky micro-bubble foam head material (used for Hibiscus Sour aquafaba cap).
 */
export function createFoamMaterial(maxAnisotropy: number): {
  material: THREE.MeshPhysicalMaterial;
  dispose: () => void;
} {
  const tex = createFoamTextures(maxAnisotropy);
  const material = new THREE.MeshPhysicalMaterial({
    map: tex.colorMap,
    bumpMap: tex.bumpMap,
    bumpScale: 0.014,
    roughness: 0.72,
    metalness: 0.0,
    sheen: 0.65,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#fffaf5'),
    clearcoat: 0.12,
    clearcoatRoughness: 0.45,
    transparent: false,
  });
  return {
    material,
    dispose: () => {
      tex.colorMap.dispose();
      tex.bumpMap.dispose();
      material.dispose();
    },
  };
}
