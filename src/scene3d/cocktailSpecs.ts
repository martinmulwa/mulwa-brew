/**
 * Mulwa Brews — 3D Drink Mixing Specifications & Choreography Math
 * Pure, framework-free module shared between the Three.js stage and unit tests.
 */

import type { DrinkId } from '../lib/teas';

export type MixStageId = 'glass' | 'ice' | 'pour' | 'mix' | 'serve';

export type GlassKind = 'coupe' | 'balloon' | 'rocks' | 'collins';

export type GarnishKind = 'hibiscus' | 'blue-pea' | 'dawa' | 'mint';

export interface MixStageMeta {
  readonly id: MixStageId;
  readonly index: number;
  readonly label: string;
  readonly targetProgress: number;
  readonly caption: string;
}

export const MIX_STAGES: readonly MixStageMeta[] = [
  { id: 'glass', index: 1, label: 'Glass', targetProgress: 0.06, caption: 'Chilled crystal vessel' },
  { id: 'ice', index: 2, label: 'Ice', targetProgress: 0.30, caption: 'Hand-cut clear ice' },
  { id: 'pour', index: 3, label: 'Pour', targetProgress: 0.56, caption: 'Botanical infusion pour' },
  { id: 'mix', index: 4, label: 'Mix', targetProgress: 0.75, caption: 'Spiral stir & effervescence' },
  { id: 'serve', index: 5, label: 'Serve', targetProgress: 1.0, caption: 'Garnished & ready to pour' },
];

export interface Drink3DSpec {
  readonly id: DrinkId;
  readonly glassKind: GlassKind;
  readonly garnishKind: GarnishKind;
  readonly bottomColor: string;
  readonly topColor: string;
  readonly mixedColor: string;
  readonly streamColor: string;
  readonly foamColor: string;
  readonly hasFoam: boolean;
  readonly carbonation: number; // 0..1 intensity
  readonly iceCount: number;
  readonly iceScale: number;
  readonly pourSpeed: number;
  readonly mixHueLabel: string;
}

export const DRINK_3D_SPECS: Record<'hibiscus' | 'blue-pea' | 'ginger' | 'green-tea', Drink3DSpec> = {
  hibiscus: {
    id: 'hibiscus',
    glassKind: 'coupe',
    garnishKind: 'hibiscus',
    bottomColor: '#6d0718', // deep crimson hibiscus reduction
    topColor: '#e98982', // sparkling gin-lime lift
    mixedColor: '#a8122b', // luminous ruby coupe hue
    streamColor: '#9c0c24',
    foamColor: '#fbf1ea', // silky aquafaba foam
    hasFoam: true,
    carbonation: 0.35,
    iceCount: 3,
    iceScale: 0.72,
    pourSpeed: 1.0,
    mixHueLabel: 'Crimson ruby',
  },
  'blue-pea': {
    id: 'blue-pea',
    glassKind: 'balloon',
    garnishKind: 'blue-pea',
    bottomColor: '#2a227e', // twilight butterfly pea indigo
    topColor: '#c9d7f5', // crisp tonic sparkle
    mixedColor: '#5c3aa8', // dusk violet shift
    streamColor: '#2e2b8f',
    foamColor: '#ffffff',
    hasFoam: false,
    carbonation: 0.95,
    iceCount: 5,
    iceScale: 0.85,
    pourSpeed: 1.05,
    mixHueLabel: 'Dusk violet',
  },
  ginger: {
    id: 'ginger',
    glassKind: 'rocks',
    garnishKind: 'dawa',
    bottomColor: '#b85c08', // highland acacia honey & ginger
    topColor: '#f2ca52', // bright lime & vodka sheen
    mixedColor: '#d98816', // warm golden amber
    streamColor: '#c8720c',
    foamColor: '#fff6dd',
    hasFoam: false,
    carbonation: 0.45,
    iceCount: 4,
    iceScale: 0.95,
    pourSpeed: 0.92,
    mixHueLabel: 'Golden amber',
  },
  'green-tea': {
    id: 'green-tea',
    glassKind: 'collins',
    garnishKind: 'mint',
    bottomColor: '#1f5e2c', // Limuru spearmint & green tea core
    topColor: '#a8d99a', // crisp soda & lime lift
    mixedColor: '#489347', // vibrant highland emerald
    streamColor: '#367c3b',
    foamColor: '#f3fbed',
    hasFoam: false,
    carbonation: 0.85,
    iceCount: 6,
    iceScale: 0.68,
    pourSpeed: 1.02,
    mixHueLabel: 'Highland emerald',
  },
};

export interface MixPhaseState {
  readonly progress: number; // clamped 0..1
  readonly stage: MixStageId;
  readonly stageIndex: number; // 0..4
  readonly iceDrop: number; // 0..1 overall ice phase
  readonly pourAmount: number; // 0..1 stream active strength
  readonly jiggerPresence: number; // 0..1 jigger entering/leaving overhead
  readonly jiggerTilt: number; // radians tilt angle
  readonly liquidLevel: number; // 0..1 volumetric fill level
  readonly splashStrength: number; // 0..1 splash droplet burst
  readonly spoonPresence: number; // 0..1 bar spoon lowered into glass
  readonly stirIntensity: number; // 0..1 vortex & wave strength
  readonly stirAngle: number; // cumulative radians along scroll
  readonly mixBlend: number; // 0 (layered) -> 1 (unified mixed drink)
  readonly foamAmount: number; // 0..1 silky foam head growth
  readonly garnishDrop: number; // 0..1 garnish landing & settling
  readonly condensation: number; // 0..1 chilled exterior droplets
  readonly bubblesIntensity: number; // 0..1 effervescence activity
  readonly detailsReveal: number; // 0..1 complete drink dossier reveal
  readonly cameraFocus: number; // 0 (wide setup) -> 1 (hero finished frame)
}

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep01(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Physical bounce easing curve simulating rigid crystal ice cubes dropping
 * onto glass/ice with damped elastic restitution.
 */
export function iceBounceEase(t: number): number {
  const x = clamp01(t);
  if (x >= 1) return 1;
  // Fast quadratic fall + damped subtle secondary hop
  if (x < 0.62) {
    const f = x / 0.62;
    return f * f;
  }
  const b = (x - 0.62) / 0.38;
  return 1 - Math.abs(Math.sin(b * Math.PI * 1.5)) * (1 - b) * 0.22;
}

/**
 * Computes every synchronized animation parameter for the 3D drink mixer
 * purely from a single normalized scroll progress value [0..1].
 */
export function computeMixPhases(rawProgress: number): MixPhaseState {
  const p = clamp01(rawProgress);

  let stage: MixStageId = 'glass';
  let stageIndex = 0;
  if (p >= 0.82) {
    stage = 'serve';
    stageIndex = 4;
  } else if (p >= 0.64) {
    stage = 'mix';
    stageIndex = 3;
  } else if (p >= 0.40) {
    stage = 'pour';
    stageIndex = 2;
  } else if (p >= 0.16) {
    stage = 'ice';
    stageIndex = 1;
  }

  // Ice drops between 0.14 -> 0.42
  const iceDrop = clamp01((p - 0.14) / 0.28);

  // Jigger slides in at 0.33, pours 0.39 -> 0.65, exits by 0.70
  const jiggerIn = smoothstep01(0.32, 0.39, p);
  const jiggerOut = 1 - smoothstep01(0.64, 0.71, p);
  const jiggerPresence = jiggerIn * jiggerOut;
  const pourIn = smoothstep01(0.38, 0.43, p);
  const pourOut = 1 - smoothstep01(0.62, 0.66, p);
  const pourAmount = pourIn * pourOut;
  const jiggerTilt = jiggerPresence * (0.28 + pourAmount * 0.86);

  // Liquid volume rises smoothly across pour window with slight inertia
  const liquidLevel = smoothstep01(0.40, 0.66, p);

  // Splash bursts strongly on ice impact and stream entry
  const iceSplash =
    Math.max(0, 1 - Math.abs(p - 0.32) / 0.08) * 0.65;
  const pourSplash = pourAmount * (0.55 + 0.45 * (1 - liquidLevel * 0.6));
  const splashStrength = clamp01(Math.max(iceSplash, pourSplash));

  // Bar spoon descends at 0.62, swirls vigorously 0.65 -> 0.82, lifts out by 0.87
  const spoonIn = smoothstep01(0.61, 0.66, p);
  const spoonOut = 1 - smoothstep01(0.81, 0.87, p);
  const spoonPresence = spoonIn * spoonOut;
  const stirIntensity = spoonPresence * Math.sin(clamp01((p - 0.62) / 0.24) * Math.PI);
  const stirAngle = clamp01((p - 0.62) / 0.25) * Math.PI * 6.5;

  // Color stratification transitions cleanly into the unified cocktail hue during mix
  const mixBlend = smoothstep01(0.62, 0.84, p);

  // Aquafaba foam builds softly near the end of pouring & crests during mixing
  const foamAmount = smoothstep01(0.56, 0.79, p);

  // Garnish settles between 0.79 -> 0.94 with gentle cushion
  const garnishDrop = smoothstep01(0.79, 0.94, p);

  // Exterior condensation chills in after ice lands and builds through serve
  const condensation = smoothstep01(0.28, 0.78, p);

  // Carbonation bubbles awaken once liquid is pouring and stay lively when served
  const bubblesIntensity = smoothstep01(0.42, 0.62, p);

  // Complete drink dossier smoothly reveals once drink is nearly finished
  const detailsReveal = smoothstep01(0.78, 0.95, p);

  // Camera glides from clean wide empty-glass showcase into heroic finished framing
  const cameraFocus = smoothstep01(0.05, 0.95, p);

  return {
    progress: p,
    stage,
    stageIndex,
    iceDrop,
    pourAmount,
    jiggerPresence,
    jiggerTilt,
    liquidLevel,
    splashStrength,
    spoonPresence,
    stirIntensity,
    stirAngle,
    mixBlend,
    foamAmount,
    garnishDrop,
    condensation,
    bubblesIntensity,
    detailsReveal,
    cameraFocus,
  };
}

export interface GlassCavityMetrics {
  readonly kind: GlassKind;
  readonly baseY: number;
  readonly cavityBottomY: number;
  readonly cavityTopY: number;
  readonly rimY: number;
  readonly maxOuterRadius: number;
  readonly footRadius: number;
  readonly liquidMaxFill: number; // 0..1 of cavity height
  /** Inner radius at normalized height t in [0..1] from cavity bottom to rim. */
  cavityRadiusAt: (t: number) => number;
}

export function getGlassCavityMetrics(kind: GlassKind): GlassCavityMetrics {
  switch (kind) {
    case 'coupe':
      return {
        kind: 'coupe',
        baseY: 0,
        cavityBottomY: 1.52,
        cavityTopY: 2.38,
        rimY: 2.42,
        maxOuterRadius: 0.98,
        footRadius: 0.62,
        liquidMaxFill: 0.86,
        cavityRadiusAt: (t) => {
          const x = clamp01(t);
          // Graceful curved saucer bowl widening swiftly from stem to flared lip
          return 0.22 + 0.72 * Math.pow(x, 0.42);
        },
      };
    case 'balloon':
      return {
        kind: 'balloon',
        baseY: 0,
        cavityBottomY: 1.15,
        cavityTopY: 2.75,
        rimY: 2.80,
        maxOuterRadius: 0.88,
        footRadius: 0.60,
        liquidMaxFill: 0.84,
        cavityRadiusAt: (t) => {
          const x = clamp01(t);
          // Bulbous mid-belly tapering elegantly slightly at rim
          const belly = Math.sin(x * Math.PI * 0.82);
          return 0.20 + 0.62 * Math.pow(Math.max(0, belly), 0.65) + 0.06 * x;
        },
      };
    case 'rocks':
      return {
        kind: 'rocks',
        baseY: 0,
        cavityBottomY: 0.34,
        cavityTopY: 1.88,
        rimY: 1.94,
        maxOuterRadius: 0.82,
        footRadius: 0.70,
        liquidMaxFill: 0.82,
        cavityRadiusAt: (t) => 0.65 + 0.11 * clamp01(t),
      };
    case 'collins':
      return {
        kind: 'collins',
        baseY: 0,
        cavityBottomY: 0.32,
        cavityTopY: 2.86,
        rimY: 2.92,
        maxOuterRadius: 0.54,
        footRadius: 0.48,
        liquidMaxFill: 0.88,
        cavityRadiusAt: (t) => 0.42 + 0.07 * clamp01(t),
      };
  }
}
