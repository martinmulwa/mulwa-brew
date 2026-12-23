/**
 * Mulwa Brews — High-Resolution Sculpted Procedural 3D Cocktail Models
 * Spline-smoothed mouth-blown glassware, optical hand-cut ice, detailed botanical garnishes,
 * brushed barware, and honed dark travertine coaster pedestal with live caustic projection.
 */

import * as THREE from 'three';
import { getGlassCavityMetrics, type GarnishKind, type GlassKind } from './cocktailSpecs';
import {
  createBrushedMetalTexture,
  createCitrusTextures,
  createContactShadowTexture,
  createFoamMaterial,
  createMintLeafTextures,
  createPetalTextures,
  createPlinthTextures,
} from './materials';

export interface CocktailGlassRig {
  readonly group: THREE.Group;
  readonly kind: GlassKind;
  readonly liquidMesh: THREE.Mesh;
  readonly foamGroup: THREE.Group;
  readonly glassMaterial: THREE.MeshPhysicalMaterial;
  readonly rimMaterial: THREE.ShaderMaterial;
  readonly updateLiquidGeometry: (fillRatio: number) => void;
  readonly cavity: ReturnType<typeof getGlassCavityMetrics>;
  readonly dispose: () => void;
}

/**
 * Smoothly resamples a sequence of 2D control points via Catmull-Rom spline so glass
 * bowls and stems bend optically like hand-blown crystal with zero angular facets.
 */
function sampleSmoothProfile(
  outerCtrl: THREE.Vector2[],
  innerCtrl: THREE.Vector2[],
  outerSamples: number,
  innerSamples: number
): THREE.Vector2[] {
  const outerCurve = new THREE.SplineCurve(outerCtrl);
  const innerCurve = new THREE.SplineCurve(innerCtrl);
  const pts: THREE.Vector2[] = [];

  for (let i = 0; i <= outerSamples; i++) {
    const p = outerCurve.getPoint(i / outerSamples);
    pts.push(new THREE.Vector2(Math.max(0.003, p.x), Math.max(0, p.y)));
  }
  for (let i = 0; i <= innerSamples; i++) {
    const p = innerCurve.getPoint(i / innerSamples);
    pts.push(new THREE.Vector2(Math.max(0.003, p.x), Math.max(0, p.y)));
  }
  return pts;
}

function createGlassProfilePoints(kind: GlassKind): THREE.Vector2[] {
  const wall = 0.036;

  if (kind === 'coupe') {
    const outer = [
      new THREE.Vector2(0.003, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.625, 0.028),
      new THREE.Vector2(0.59, 0.068),
      new THREE.Vector2(0.24, 0.12),
      new THREE.Vector2(0.078, 0.28),
      new THREE.Vector2(0.052, 0.85),
      new THREE.Vector2(0.070, 1.32),
      new THREE.Vector2(0.22, 1.48),
      new THREE.Vector2(0.56, 1.56),
      new THREE.Vector2(0.84, 1.79),
      new THREE.Vector2(0.955, 2.08),
      new THREE.Vector2(0.98, 2.38),
      new THREE.Vector2(0.96, 2.42),
    ];
    const inner = [
      new THREE.Vector2(0.935, 2.38),
      new THREE.Vector2(0.91, 2.08),
      new THREE.Vector2(0.795, 1.80),
      new THREE.Vector2(0.52, 1.60),
      new THREE.Vector2(0.21, 1.53),
      new THREE.Vector2(0.003, 1.51),
    ];
    return sampleSmoothProfile(outer, inner, 44, 24);
  }

  if (kind === 'balloon') {
    const outer = [
      new THREE.Vector2(0.003, 0.0),
      new THREE.Vector2(0.54, 0.0),
      new THREE.Vector2(0.605, 0.028),
      new THREE.Vector2(0.555, 0.072),
      new THREE.Vector2(0.20, 0.125),
      new THREE.Vector2(0.068, 0.30),
      new THREE.Vector2(0.052, 0.72),
      new THREE.Vector2(0.080, 1.02),
      new THREE.Vector2(0.32, 1.15),
      new THREE.Vector2(0.65, 1.38),
      new THREE.Vector2(0.85, 1.74),
      new THREE.Vector2(0.885, 2.12),
      new THREE.Vector2(0.79, 2.48),
      new THREE.Vector2(0.69, 2.77),
      new THREE.Vector2(0.67, 2.80),
    ];
    const inner = [
      new THREE.Vector2(0.648, 2.76),
      new THREE.Vector2(0.742, 2.47),
      new THREE.Vector2(0.83, 2.12),
      new THREE.Vector2(0.795, 1.75),
      new THREE.Vector2(0.605, 1.42),
      new THREE.Vector2(0.28, 1.21),
      new THREE.Vector2(0.003, 1.15),
    ];
    return sampleSmoothProfile(outer, inner, 48, 28);
  }

  if (kind === 'rocks') {
    const outer = [
      new THREE.Vector2(0.003, 0.0),
      new THREE.Vector2(0.64, 0.0),
      new THREE.Vector2(0.70, 0.036),
      new THREE.Vector2(0.725, 0.32),
      new THREE.Vector2(0.77, 1.08),
      new THREE.Vector2(0.82, 1.89),
      new THREE.Vector2(0.80, 1.94),
    ];
    const inner = [
      new THREE.Vector2(0.775, 1.89),
      new THREE.Vector2(0.725, 1.08),
      new THREE.Vector2(0.665, 0.40),
      new THREE.Vector2(0.58, 0.34),
      new THREE.Vector2(0.003, 0.32),
    ];
    return sampleSmoothProfile(outer, inner, 32, 22);
  }

  const outer = [
    new THREE.Vector2(0.003, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.48, 0.036),
    new THREE.Vector2(0.492, 0.34),
    new THREE.Vector2(0.515, 1.56),
    new THREE.Vector2(0.54, 2.88),
    new THREE.Vector2(0.52, 2.92),
  ];
  const inner = [
    new THREE.Vector2(0.52 - wall * 0.72, 2.87),
    new THREE.Vector2(0.47, 1.56),
    new THREE.Vector2(0.435, 0.38),
    new THREE.Vector2(0.38, 0.32),
    new THREE.Vector2(0.003, 0.30),
  ];
  return sampleSmoothProfile(outer, inner, 32, 22);
}

/**
 * Generates high-resolution LatheGeometry for the rising liquid volume strictly fitted inside
 * the glass cavity up to normalized height fillRatio [0..1].
 */
function buildLiquidLathe(kind: GlassKind, fillRatio: number): THREE.LatheGeometry {
  const cavity = getGlassCavityMetrics(kind);
  const effectiveFill = Math.max(0.001, Math.min(1, fillRatio)) * cavity.liquidMaxFill;
  const topY = cavity.cavityBottomY + (cavity.cavityTopY - cavity.cavityBottomY) * effectiveFill;
  const steps = 28;
  const pts: THREE.Vector2[] = [];

  pts.push(new THREE.Vector2(0.003, cavity.cavityBottomY + 0.01));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = u * effectiveFill;
    const y = cavity.cavityBottomY + (cavity.cavityTopY - cavity.cavityBottomY) * t;
    const r = Math.max(0.02, cavity.cavityRadiusAt(t) - 0.014);
    pts.push(new THREE.Vector2(r, y));
  }
  const topR = Math.max(0.02, cavity.cavityRadiusAt(effectiveFill) - 0.014);
  // Subtle concave capillary meniscus rise hugging glass inner wall!
  pts.push(new THREE.Vector2(topR * 0.99, topY + 0.014));
  pts.push(new THREE.Vector2(topR * 0.91, topY - 0.004));
  pts.push(new THREE.Vector2(topR * 0.50, topY - 0.010));
  pts.push(new THREE.Vector2(0.003, topY - 0.010));

  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

export function buildCocktailGlass(
  kind: GlassKind,
  glassMaterial: THREE.MeshPhysicalMaterial,
  rimMaterial: THREE.ShaderMaterial,
  liquidMaterial: THREE.ShaderMaterial,
  maxAnisotropy: number
): CocktailGlassRig {
  const group = new THREE.Group();
  const cavity = getGlassCavityMetrics(kind);
  const profile = createGlassProfilePoints(kind);
  const glassGeo = new THREE.LatheGeometry(profile, 72);
  glassGeo.computeVertexNormals();

  const outerGlass = new THREE.Mesh(glassGeo, glassMaterial);
  outerGlass.renderOrder = 4;
  outerGlass.castShadow = true;
  outerGlass.receiveShadow = false;
  group.add(outerGlass);

  const rimShell = new THREE.Mesh(glassGeo, rimMaterial);
  rimShell.renderOrder = 5;
  rimShell.scale.set(1.003, 1.001, 1.003);
  group.add(rimShell);

  const rimRadius =
    kind === 'coupe' ? 0.96 : kind === 'balloon' ? 0.67 : kind === 'rocks' ? 0.80 : 0.52;
  const lipGeo = new THREE.TorusGeometry(rimRadius, 0.016, 14, 80);
  const lipMat = new THREE.MeshPhysicalMaterial({
    color: '#fffdf9',
    roughness: 0.03,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const lipRing = new THREE.Mesh(lipGeo, lipMat);
  lipRing.rotation.x = Math.PI / 2;
  lipRing.position.y = cavity.rimY - 0.014;
  lipRing.renderOrder = 6;
  group.add(lipRing);

  const footRingGeo = new THREE.TorusGeometry(cavity.footRadius * 0.945, 0.015, 12, 72);
  const footRing = new THREE.Mesh(footRingGeo, lipMat);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.024;
  footRing.renderOrder = 6;
  group.add(footRing);

  const disposables: Array<{ dispose: () => void }> = [glassGeo, lipGeo, lipMat, footRingGeo];

  if (kind === 'rocks' || kind === 'collins') {
    const thickGeo = new THREE.CylinderGeometry(
      cavity.footRadius * 0.88,
      cavity.footRadius * 0.91,
      0.23,
      56
    );
    const thickMat = new THREE.MeshPhysicalMaterial({
      color: '#edf3f8',
      roughness: 0.04,
      metalness: 0.0,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const thickBase = new THREE.Mesh(thickGeo, thickMat);
    thickBase.position.y = 0.16;
    thickBase.renderOrder = 1;
    group.add(thickBase);
    disposables.push(thickGeo, thickMat);

    // Fluted vertical cut-crystal ribs
    const ribCount = kind === 'rocks' ? 20 : 24;
    const ribHeight = (cavity.cavityTopY - cavity.cavityBottomY) * (kind === 'rocks' ? 0.90 : 0.94);
    const ribGeo = new THREE.CylinderGeometry(0.015, 0.012, ribHeight, 8);
    const ribMat = new THREE.MeshPhysicalMaterial({
      color: '#fffdfa',
      roughness: 0.04,
      metalness: 0.0,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    const ribInst = new THREE.InstancedMesh(ribGeo, ribMat, ribCount);
    const dummy = new THREE.Object3D();
    const midY = cavity.cavityBottomY + ribHeight * 0.5;
    const rad = cavity.cavityRadiusAt(0.45) + 0.064;
    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * rad, midY, Math.sin(a) * rad);
      dummy.rotation.set(0, -a, 0);
      dummy.updateMatrix();
      ribInst.setMatrixAt(i, dummy.matrix);
    }
    ribInst.instanceMatrix.needsUpdate = true;
    ribInst.renderOrder = 5;
    group.add(ribInst);
    disposables.push(ribGeo, ribMat);
  }

  const initialLiquidGeo = buildLiquidLathe(kind, 0.01);
  const liquidMesh = new THREE.Mesh(initialLiquidGeo, liquidMaterial);
  liquidMesh.renderOrder = 2;
  liquidMesh.visible = false;
  group.add(liquidMesh);

  // Velvety micro-bubble aquafaba foam cap with bitters/hibiscus art (Hibiscus Sour)
  const foamGroup = new THREE.Group();
  const foamMatBundle = createFoamMaterial(maxAnisotropy);
  const foamR = cavity.cavityRadiusAt(cavity.liquidMaxFill) - 0.016;
  const foamBaseGeo = new THREE.CylinderGeometry(foamR, foamR * 0.96, 0.13, 64);
  const foamBase = new THREE.Mesh(foamBaseGeo, foamMatBundle.material);
  foamBase.position.y = 0.025;
  foamBase.renderOrder = 3;
  foamGroup.add(foamBase);

  const foamTopGeo = new THREE.CircleGeometry(foamR * 0.99, 64);
  const foamTop = new THREE.Mesh(foamTopGeo, foamMatBundle.material);
  foamTop.rotation.x = -Math.PI / 2;
  foamTop.position.y = 0.092;
  foamTop.renderOrder = 3;
  foamGroup.add(foamTop);

  foamGroup.visible = false;
  group.add(foamGroup);
  disposables.push(foamBaseGeo, foamTopGeo, foamMatBundle);

  let currentQuantizedFill = -1;
  const updateLiquidGeometry = (fillRatio: number) => {
    const clamped = Math.max(0, Math.min(1, fillRatio));
    if (clamped <= 0.005) {
      liquidMesh.visible = false;
      return;
    }
    liquidMesh.visible = true;
    const q = Math.round(clamped * 120);
    if (q !== currentQuantizedFill) {
      currentQuantizedFill = q;
      const oldGeo = liquidMesh.geometry;
      liquidMesh.geometry = buildLiquidLathe(kind, q / 120);
      oldGeo.dispose();
    }
  };

  return {
    group,
    kind,
    liquidMesh,
    foamGroup,
    glassMaterial,
    rimMaterial,
    updateLiquidGeometry,
    cavity,
    dispose: () => {
      liquidMesh.geometry.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Builds organically sculpted hand-cut crystal ice cubes using the custom optical GLSL shader
 * (zero wireframe lines, zero white matte tofu slabs!).
 */
export function buildIceCubes(
  maxCount: number,
  iceMaterial: THREE.ShaderMaterial
): { cubes: THREE.Mesh[]; dispose: () => void } {
  const makeCubeGeo = (seedOffset: number) => {
    const geo = new THREE.BoxGeometry(0.43, 0.40, 0.43, 6, 6, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      const len = Math.pow(
        Math.pow(Math.abs(x / 0.215), 4.8) +
          Math.pow(Math.abs(y / 0.20), 4.8) +
          Math.pow(Math.abs(z / 0.215), 4.8),
        1 / 4.8
      );
      const shrink = 1 / Math.max(1, len);
      const wobble =
        1 + Math.sin(x * 14 + seedOffset) * 0.036 + Math.cos(z * 11 + seedOffset * 1.6) * 0.036;
      x *= shrink * wobble;
      y *= shrink * (0.98 + Math.sin(y * 10 + seedOffset) * 0.03);
      z *= shrink * wobble;
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const cubes: THREE.Mesh[] = [];
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < maxCount; i++) {
    const geo = makeCubeGeo(i * 2.13);
    geos.push(geo);
    const mesh = new THREE.Mesh(geo, iceMaterial);
    mesh.renderOrder = 3;
    mesh.visible = false;
    cubes.push(mesh);
  }
  return {
    cubes,
    dispose: () => geos.forEach((g) => g.dispose()),
  };
}

/**
 * Gleaming brushed brass/copper Japanese-style double cocktail jigger.
 */
export function buildJiggerPourer(maxAnisotropy: number): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const brushed = createBrushedMetalTexture(maxAnisotropy);
  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d69e58'),
    metalness: 0.94,
    roughness: 0.20,
    bumpMap: brushed,
    bumpScale: 0.008,
  });
  const darkInnerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2d1609'),
    metalness: 0.65,
    roughness: 0.35,
  });

  const profile = [
    new THREE.Vector2(0.003, -0.40),
    new THREE.Vector2(0.20, -0.40),
    new THREE.Vector2(0.18, -0.35),
    new THREE.Vector2(0.092, -0.02),
    new THREE.Vector2(0.092, 0.02),
    new THREE.Vector2(0.268, 0.50),
    new THREE.Vector2(0.285, 0.56),
    new THREE.Vector2(0.272, 0.575),
    new THREE.Vector2(0.258, 0.56),
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 48);
  bodyGeo.computeVertexNormals();
  group.add(new THREE.Mesh(bodyGeo, brassMat));

  const waistGeo = new THREE.TorusGeometry(0.10, 0.026, 12, 32);
  const waist = new THREE.Mesh(waistGeo, brassMat);
  waist.rotation.x = Math.PI / 2;
  group.add(waist);

  const innerGeo = new THREE.CircleGeometry(0.26, 32);
  const inner = new THREE.Mesh(innerGeo, darkInnerMat);
  inner.rotation.x = -Math.PI / 2;
  inner.position.set(0, 0.535, 0);
  group.add(inner);

  return {
    group,
    dispose: () => {
      brushed.dispose();
      brassMat.dispose();
      darkInnerMat.dispose();
      bodyGeo.dispose();
      waistGeo.dispose();
      innerGeo.dispose();
    },
  };
}

/**
 * Authentic brushed copper/gold twisted-shaft cocktail bar spoon.
 */
export function buildBarSpoon(maxAnisotropy: number): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const brushed = createBrushedMetalTexture(maxAnisotropy);
  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#deb274'),
    metalness: 0.96,
    roughness: 0.14,
    bumpMap: brushed,
    bumpScale: 0.005,
  });

  const helixPts: THREE.Vector3[] = [];
  const segs = 56;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = t * 1.55;
    const r = t < 0.08 || t > 0.9 ? 0 : 0.021;
    const a = t * Math.PI * 14;
    helixPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(helixPts);
  const shaftGeo = new THREE.TubeGeometry(curve, 72, 0.020, 10, false);
  group.add(new THREE.Mesh(shaftGeo, metalMat));

  const bowlGeo = new THREE.SphereGeometry(0.105, 18, 12);
  const bowl = new THREE.Mesh(bowlGeo, metalMat);
  bowl.scale.set(0.85, 0.22, 1.38);
  bowl.position.set(0, 0.0, 0.04);
  group.add(bowl);

  const finialGeo = new THREE.CylinderGeometry(0.056, 0.044, 0.026, 24);
  const finial = new THREE.Mesh(finialGeo, metalMat);
  finial.position.set(0, 1.58, 0);
  group.add(finial);

  return {
    group,
    dispose: () => {
      brushed.dispose();
      metalMat.dispose();
      shaftGeo.dispose();
      bowlGeo.dispose();
      finialGeo.dispose();
    },
  };
}

/**
 * Helper: builds an organically arched, pointed botanical leaf blade geometry.
 */
function buildBotanicalLeafGeo(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.17, 0.34, 8, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y + 0.17) / 0.34)); // clamped to avoid negative Math.pow NaN
    // Taper smoothly into natural teardrop spearmint leaf silhouette
    const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    x *= widthProfile * 1.15;
    // Graceful midrib V-cup + gentle downward arch toward tip
    const z = -Math.pow(Math.abs(x) * 4.5, 1.5) * 0.032 - Math.pow(t, 1.7) * 0.085;
    pos.setXYZ(i, x, t * 0.32, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds sculpted photographic botanical garnishes tailored to each Mulwa Brews drink.
 */
export function buildGarnishGroup(kind: GarnishKind, maxAnisotropy: number): THREE.Group {
  const group = new THREE.Group();

  if (kind === 'hibiscus') {
    const limeTex = createCitrusTextures('dehydrated-lime', maxAnisotropy);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.038, 40),
      new THREE.MeshPhysicalMaterial({
        map: limeTex.colorMap,
        bumpMap: limeTex.bumpMap,
        bumpScale: 0.012,
        roughness: 0.42,
        clearcoat: 0.25,
      })
    );
    wheel.position.set(-0.26, 0.14, 0.18);
    wheel.rotation.set(0.45, 0.35, -0.32);
    group.add(wheel);

    // Sculpted layered crimson hibiscus blossom + golden stamen dots
    const petalTex = createPetalTextures(maxAnisotropy);
    const petalMat = new THREE.MeshPhysicalMaterial({
      map: petalTex.colorMap,
      bumpMap: petalTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.50,
      sheen: 0.45,
      sheenColor: new THREE.Color('#ff708e'),
      side: THREE.DoubleSide,
    });
    const petalGeo = new THREE.PlaneGeometry(0.24, 0.28, 8, 10);
    const pAttr = petalGeo.attributes.position;
    for (let i = 0; i < pAttr.count; i++) {
      let x = pAttr.getX(i);
      const y = pAttr.getY(i);
      const t = (y + 0.14) / 0.28;
      x *= 0.45 + 0.75 * Math.sin(t * Math.PI * 0.85);
      const z = -Math.pow(x * 2.4, 2) * 0.09 + Math.sin(t * 7.5) * 0.028;
      pAttr.setXYZ(i, x, y, z);
    }
    petalGeo.computeVertexNormals();
    for (let k = 0; k < 5; k++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      const a = (k / 5) * Math.PI * 2;
      p.position.set(0.26 + Math.cos(a) * 0.10, 0.11, -0.04 + Math.sin(a) * 0.10);
      p.rotation.set(-0.88 + (k % 2) * 0.08, a, 0.15);
      group.add(p);
    }
    // Golden pollen stamens peeking from hibiscus throat
    const stamenMat = new THREE.MeshStandardMaterial({ color: '#e6b83e', roughness: 0.5 });
    const stamenGeo = new THREE.SphereGeometry(0.018, 8, 8);
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      const st = new THREE.Mesh(stamenGeo, stamenMat);
      st.position.set(0.26 + Math.cos(a) * 0.045, 0.18 + (s % 2) * 0.02, -0.04 + Math.sin(a) * 0.045);
      group.add(st);
    }
  } else if (kind === 'blue-pea') {
    const stemMat = new THREE.MeshStandardMaterial({ color: '#4d3720', roughness: 0.88 });
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: '#345e2e',
      roughness: 0.52,
      sheen: 0.35,
      sheenColor: new THREE.Color('#8eb07c'),
    });
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, -0.28, 0.08),
      new THREE.Vector3(0.18, 0.10, 0.02),
      new THREE.Vector3(0.25, 0.42, -0.05),
      new THREE.Vector3(0.31, 0.62, -0.08),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 8, false), stemMat));

    const needleGeo = new THREE.CylinderGeometry(0.005, 0.014, 0.165, 6);
    for (let i = 0; i < 42; i++) {
      const t = 0.22 + (i / 42) * 0.76;
      const pt = curve.getPoint(t);
      const a = i * 2.39996;
      const leaf = new THREE.Mesh(needleGeo, leafMat);
      leaf.position.set(pt.x + Math.cos(a) * 0.046, pt.y, pt.z + Math.sin(a) * 0.046);
      leaf.rotation.set(0.68 * Math.sin(a), a, -0.56);
      group.add(leaf);
    }

    // Glossy curled lemon peel twist with citrus oil rind sheen
    const lemonTex = createCitrusTextures('lemon', maxAnisotropy);
    const twistPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const a = u * Math.PI * 2.35;
      twistPts.push(
        new THREE.Vector3(-0.22 + Math.cos(a) * 0.09, 0.02 + u * 0.28, 0.12 + Math.sin(a) * 0.09)
      );
    }
    const twist = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twistPts), 40, 0.026, 10, false),
      new THREE.MeshPhysicalMaterial({
        color: '#f0c41e',
        map: lemonTex.colorMap,
        bumpMap: lemonTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.28,
        clearcoat: 0.65,
      })
    );
    group.add(twist);
  } else if (kind === 'dawa') {
    // Turned wooden Kenyan honey dipper (mwiko) with glossy dripping honey glaze
    const woodMat = new THREE.MeshPhysicalMaterial({
      color: '#a86b2e',
      roughness: 0.42,
      clearcoat: 0.35,
    });
    const honeyMat = new THREE.MeshPhysicalMaterial({
      color: '#e08b12',
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.020, 1.15, 20), woodMat);
    handle.position.set(0.26, 0.24, -0.02);
    handle.rotation.z = -0.34;
    group.add(handle);

    const dipperPts = [
      new THREE.Vector2(0.004, -0.34),
      new THREE.Vector2(0.06, -0.30),
      new THREE.Vector2(0.11, -0.26),
      new THREE.Vector2(0.06, -0.22),
      new THREE.Vector2(0.12, -0.18),
      new THREE.Vector2(0.06, -0.14),
      new THREE.Vector2(0.115, -0.10),
      new THREE.Vector2(0.058, -0.06),
      new THREE.Vector2(0.095, -0.02),
      new THREE.Vector2(0.028, 0.03),
    ];
    const dipperHead = new THREE.Mesh(new THREE.LatheGeometry(dipperPts, 32), honeyMat);
    dipperHead.position.set(0.16, -0.04, -0.02);
    dipperHead.rotation.z = -0.34;
    group.add(dipperHead);

    const limeTex = createCitrusTextures('charred-lime', maxAnisotropy);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.044, 40),
      new THREE.MeshPhysicalMaterial({
        map: limeTex.colorMap,
        bumpMap: limeTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.36,
        clearcoat: 0.45,
      })
    );
    wheel.position.set(-0.24, 0.08, 0.18);
    wheel.rotation.set(0.55, 0.25, -0.4);
    group.add(wheel);
  } else {
    // True curved veined spearmint leaf bouquet + fresh wet lime wheel
    const mintTex = createMintLeafTextures(maxAnisotropy);
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: mintTex.colorMap,
      bumpMap: mintTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.44,
      sheen: 0.32,
      sheenColor: new THREE.Color('#9ad98c'),
      clearcoat: 0.18,
      side: THREE.DoubleSide,
    });
    const leafGeo = buildBotanicalLeafGeo();

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + (i % 2) * 0.18;
      const tier = i < 4 ? 0.10 : 0.02;
      const rad = i < 4 ? 0.04 : 0.09;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(-0.08 + Math.cos(a) * rad, tier, Math.sin(a) * rad);
      leaf.rotation.set(0.52 + (i % 3) * 0.18, a, 0.14);
      leaf.scale.setScalar(i < 4 ? 0.85 : 1.12);
      group.add(leaf);
    }

    const limeTex = createCitrusTextures('fresh-lime', maxAnisotropy);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.040, 40),
      new THREE.MeshPhysicalMaterial({
        map: limeTex.colorMap,
        bumpMap: limeTex.bumpMap,
        bumpScale: 0.014,
        roughness: 0.28,
        clearcoat: 0.65,
      })
    );
    wheel.position.set(0.28, 0.13, 0.12);
    wheel.rotation.set(0.92, 0.38, -0.42);
    group.add(wheel);
  }

  return group;
}

/**
 * Grounded honed dark travertine circular coaster pedestal + brushed brass collar +
 * dual contact shadows + live animated caustic light projection pool receiver.
 */
export function buildStudioPedestal(
  maxAnisotropy: number,
  causticMaterial: THREE.ShaderMaterial
): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const plinthTex = createPlinthTextures(maxAnisotropy);
  const shadowTex = createContactShadowTexture(maxAnisotropy);
  const brushedTex = createBrushedMetalTexture(maxAnisotropy);

  const plinthGeo = new THREE.CylinderGeometry(1.18, 1.28, 0.14, 72);
  const plinthMat = new THREE.MeshStandardMaterial({
    map: plinthTex.colorMap,
    roughnessMap: plinthTex.roughnessMap,
    bumpMap: plinthTex.bumpMap,
    bumpScale: 0.018,
    roughness: 0.78,
    metalness: 0.08,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.072;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Gleaming chamfered brushed brass rim inlay
  const collarGeo = new THREE.TorusGeometry(1.178, 0.016, 14, 80);
  const collarMat = new THREE.MeshStandardMaterial({
    color: '#d4a35d',
    metalness: 0.94,
    roughness: 0.18,
    bumpMap: brushedTex,
    bumpScale: 0.006,
  });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.004;
  group.add(collar);

  // Subtle recessed dark inner rim groove
  const innerGrooveGeo = new THREE.TorusGeometry(0.96, 0.008, 10, 72);
  const innerGrooveMat = new THREE.MeshStandardMaterial({
    color: '#120a07',
    roughness: 0.9,
    metalness: 0.1,
  });
  const innerGroove = new THREE.Mesh(innerGrooveGeo, innerGrooveMat);
  innerGroove.rotation.x = Math.PI / 2;
  innerGroove.position.y = 0.002;
  group.add(innerGroove);

  // Tight ambient occlusion shadow directly beneath glass foot
  const glassShadowGeo = new THREE.PlaneGeometry(1.85, 1.85);
  const glassShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const glassShadow = new THREE.Mesh(glassShadowGeo, glassShadowMat);
  glassShadow.rotation.x = -Math.PI / 2;
  glassShadow.position.y = 0.006;
  group.add(glassShadow);

  // Live animated colored caustic light projection shimmering across coaster & tabletop!
  const causticGeo = new THREE.PlaneGeometry(3.4, 3.0);
  const causticMesh = new THREE.Mesh(causticGeo, causticMaterial);
  causticMesh.rotation.x = -Math.PI / 2;
  causticMesh.position.set(0.45, 0.012, 0.25);
  causticMesh.renderOrder = 1;
  group.add(causticMesh);

  // Wide directional tabletop shadow beneath the travertine coaster
  const floorShadowGeo = new THREE.PlaneGeometry(4.8, 4.4);
  const floorShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const floorShadow = new THREE.Mesh(floorShadowGeo, floorShadowMat);
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.set(0.22, -0.146, 0.14);
  group.add(floorShadow);

  return {
    group,
    dispose: () => {
      plinthTex.colorMap.dispose();
      plinthTex.roughnessMap.dispose();
      plinthTex.bumpMap.dispose();
      shadowTex.dispose();
      brushedTex.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      innerGrooveGeo.dispose();
      innerGrooveMat.dispose();
      glassShadowGeo.dispose();
      glassShadowMat.dispose();
      causticGeo.dispose();
      floorShadowGeo.dispose();
      floorShadowMat.dispose();
    },
  };
}
