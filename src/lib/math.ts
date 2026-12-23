/**
 * Mulwa Brews — Motion, Layout & Colour Math Helpers
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import {
  ARRIVING_FILMED_X,
  CHAMELEON_LEFT_X,
  CHAMELEON_RIGHT_X,
  FRAME_COUNT,
  GLASS_BOTTOM_HALF_W,
  GLASS_BOTTOM_Y,
  GLASS_TOP_HALF_W,
  GLASS_TOP_Y,
  GROUND_CLIP_Y,
  LEAVING_X,
  REST_X,
} from './frames';
import type { RGB, TeaTint } from './teas';

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const c = clamp(t, 0, 1);
  return [
    Math.round(mix(a[0], b[0], c)),
    Math.round(mix(a[1], b[1], c)),
    Math.round(mix(a[2], b[2], c)),
  ];
}

export function rgbToCss(rgb: RGB): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/**
 * Compresses the horizontal travel of the arriving glass so it enters sooner
 * while ending strictly at the rest position.
 */
export function filmedToShownX(filmedX: number): number {
  const d = filmedX - REST_X;
  const arg = (d - 1400) / 120;
  const softplus = arg > 30 ? arg : Math.log1p(Math.exp(arg));
  return REST_X + 0.38 * d + 0.62 * 190 * Math.tanh(d / 190) + 0.8 * 120 * softplus;
}

/** Tapering half-width of the glass at a given clip y coordinate. */
export function glassHalfWidth(clipY: number, padding = 3): number {
  const t = clamp((clipY - GLASS_TOP_Y) / (GLASS_BOTTOM_Y - GLASS_TOP_Y), 0, 1);
  return mix(GLASS_TOP_HALF_W, GLASS_BOTTOM_HALF_W, t) + padding;
}

export interface SceneLayout {
  readonly isUpright: boolean;
  readonly u: number;
  readonly width: number;
  readonly height: number;
  readonly navTop: number;
  readonly navHeight: number;
  readonly navBottom: number;
  readonly cardWidth: number;
  readonly cardHeight: number;
  readonly groundY: number;
  readonly scale: number;
  readonly viewWidth: number;
  readonly restViewLeft: number;
  readonly paragraphLeft: number;
  readonly paragraphTop: number;
  readonly viewMenuTop: number;
}

export function computeLayout(width: number, height: number): SceneLayout {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const isUpright = safeW < safeH;

  if (!isUpright) {
    // Handle short landscape phones (e.g., 667x375) cleanly alongside desktop/tablet/widescreen.
    const isShortLandscape = safeH < 520;
    const u = Math.min(safeW / 1440, safeH / 860);
    const navTop = isShortLandscape ? 10 : Math.max(12, Math.min(28, 20 * u));
    const navHeight = isShortLandscape ? 42 : Math.max(46, Math.min(82, 72 * u));
    const navBottom = navTop + navHeight;
    const cardWidth = isShortLandscape
      ? Math.max(296, Math.min(340, safeW * 0.44))
      : Math.max(320, Math.min(430, 385 * u));
    const cardHeight = isShortLandscape
      ? Math.max(88, Math.min(104, safeH * 0.27))
      : Math.max(122, Math.min(176, 152 * u));
    const bottomPad = isShortLandscape ? 12 : Math.max(20, Math.min(42, 32 * u));
    const groundY = Math.min(
      (isShortLandscape ? 0.68 : 0.742) * safeH,
      safeH - bottomPad - cardHeight * (isShortLandscape ? 1.04 : 0.96)
    );
    const maxScaleH = Math.max(0.15, (groundY - navBottom - (isShortLandscape ? 8 : 14 * u)) / 633);
    const maxScaleW = safeW / (isShortLandscape ? 1900 : 1735);
    const scale = Math.max(0.15, Math.min(maxScaleW, maxScaleH));
    const viewWidth = safeW / scale;
    const restViewLeft = 70 - (viewWidth - 1735) * 0.36;

    const rightColumnW = isShortLandscape ? 210 : Math.max(220, Math.min(340, 315 * Math.max(0.85, u)));
    const rawParaLeft = 1099 * u + Math.max(0, safeW - 1440 * u) * 0.65;
    const maxParaLeft = safeW - rightColumnW - (isShortLandscape ? 16 : Math.max(20, 28 * u));
    const paragraphLeft = Math.max(16, Math.min(rawParaLeft, maxParaLeft));
    const paragraphTop = Math.max(navBottom + (isShortLandscape ? 10 : 18), 127 * u);
    const viewMenuTop = Math.max(
      paragraphTop + (isShortLandscape ? 72 : 104 * Math.max(0.88, Math.min(1.15, u))),
      293 * u
    );

    return {
      isUpright,
      u,
      width: safeW,
      height: safeH,
      navTop,
      navHeight,
      navBottom,
      cardWidth,
      cardHeight,
      groundY,
      scale,
      viewWidth,
      restViewLeft,
      paragraphLeft,
      paragraphTop,
      viewMenuTop,
    };
  }

  // Upright phones & portrait tablets (320px .. 1024px+ wide)
  const isPortraitTablet = safeW >= 600;
  const isTallPhone = !isPortraitTablet && safeH >= 640;
  const u = Math.min(safeW / (isPortraitTablet ? 680 : 390), safeH / (isPortraitTablet ? 980 : 760));
  const navTop = isPortraitTablet ? 18 : 12;
  const navHeight = isPortraitTablet ? 58 : 50;
  const navBottom = navTop + navHeight;
  const sideInset = isPortraitTablet ? 24 : 14;
  const cardWidth = isPortraitTablet
    ? Math.min(460, safeW - sideInset * 2)
    : Math.max(240, safeW - sideInset * 2);
  const cardHeight = isPortraitTablet ? 140 : isTallPhone ? 120 : 104;
  const bottomMargin = isPortraitTablet ? 26 : 22;
  // Center the chameleon & crystal glass gracefully between the calm intro copy and switcher strip.
  const dockReserve = isPortraitTablet ? 148 : isTallPhone ? 142 : 62;
  const groundY = safeH - bottomMargin - cardHeight - dockReserve;
  const safeTopForScene = navBottom + (isPortraitTablet ? 105 * u : isTallPhone ? 92 * u : 88 * u);
  const availSceneH = Math.max(160, groundY - safeTopForScene);
  // Fit full chameleon tail through widest cocktail glass with symmetric side margins.
  const scale = Math.max(0.18, Math.min(safeW / 1400, availSceneH / 560));
  const viewWidth = safeW / scale;
  const restViewLeft = 740 - viewWidth / 2;

  return {
    isUpright,
    u,
    width: safeW,
    height: safeH,
    navTop,
    navHeight,
    navBottom,
    cardWidth,
    cardHeight,
    groundY,
    scale,
    viewWidth,
    restViewLeft,
    paragraphLeft: isPortraitTablet ? 28 : 16,
    paragraphTop: navBottom + (isPortraitTablet ? 76 * u : 62 * u),
    viewMenuTop: navBottom + (isPortraitTablet ? 140 * u : 122 * u),
  };
}

export function getViewLeftForFrame(layout: SceneLayout, frameIndex: number): number {
  if (!layout.isUpright) return layout.restViewLeft;
  const shiftIn = smoothstep(2, 40, frameIndex);
  const shiftOut = 1 - smoothstep(88, 126, frameIndex);
  const walkShift = shiftIn * shiftOut;
  const centerX = mix(740, 695, walkShift);
  return centerX - layout.viewWidth / 2;
}

export function clipToScreenX(layout: SceneLayout, clipX: number, viewLeft: number): number {
  return (clipX - viewLeft) * layout.scale;
}

export function clipToScreenY(layout: SceneLayout, clipY: number): number {
  return layout.groundY - (GROUND_CLIP_Y - clipY) * layout.scale;
}

export function getFrameMetrics(frameIndex: number) {
  const i = clamp(Math.round(frameIndex), 0, FRAME_COUNT - 1);
  const leavingX = LEAVING_X[i];
  const arrivingFilmedX = ARRIVING_FILMED_X[i];
  const arrivingShownX = filmedToShownX(arrivingFilmedX);
  const chameleonLeftX = CHAMELEON_LEFT_X[i];
  const chameleonRightX = CHAMELEON_RIGHT_X[i];
  return {
    index: i,
    leavingX,
    arrivingFilmedX,
    arrivingShownX,
    chameleonLeftX,
    chameleonRightX,
  };
}

/**
 * Smoothly linearly interpolates glass, camera, and chameleon bounds between
 * adjacent Appendix A frames so movement glides at 60/120fps with zero stepping.
 */
export function getInterpolatedFrameMetrics(frameIndex: number) {
  const f = clamp(frameIndex, 0, FRAME_COUNT - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(FRAME_COUNT - 1, i0 + 1);
  const t = f - i0;
  const leavingX = mix(LEAVING_X[i0], LEAVING_X[i1], t);
  const arrivingFilmedX = mix(ARRIVING_FILMED_X[i0], ARRIVING_FILMED_X[i1], t);
  const arrivingShownX = filmedToShownX(arrivingFilmedX);
  const chameleonLeftX = mix(CHAMELEON_LEFT_X[i0], CHAMELEON_LEFT_X[i1], t);
  const chameleonRightX = mix(CHAMELEON_RIGHT_X[i0], CHAMELEON_RIGHT_X[i1], t);
  return {
    index: f,
    leavingX,
    arrivingFilmedX,
    arrivingShownX,
    chameleonLeftX,
    chameleonRightX,
  };
}

/**
 * Exact frame where the chameleon's nose/front foot reaches the arriving glass's
 * left edge (CHAMELEON_RIGHT_X[116] = 1086, shown left edge = 1086.3).
 * Before this frame, skin & backdrop strictly hold the previous tea's colour.
 */
export const TOUCH_CONTACT_FRAME = 116;

/** Fraction of each scroll segment spent walking up to glass contact (0..0.78). */
export const TOUCH_SCROLL_RATIO = 0.78;

export interface ScrollSegmentState {
  readonly oldTeaIndex: number;
  readonly newTeaIndex: number;
  readonly localProgress: number; // 0..1 within current segment
  readonly frameIndex: number; // 0..147 continuous
  readonly hasTouched: boolean;
  readonly colorProgress: number; // 0 strictly before touch, 0..1 after touching next glass
  readonly settledTeaIndex: number; // changes once color transition passes halfway
}

export function computeScrollSegment(
  scrollProgress: number,
  teaCount = 4
): ScrollSegmentState {
  const maxS = Math.max(0, teaCount - 1);
  const clamped = clamp(scrollProgress, 0, maxS);
  if (clamped >= maxS) {
    return {
      oldTeaIndex: maxS,
      newTeaIndex: maxS,
      localProgress: 0,
      frameIndex: 0,
      hasTouched: false,
      colorProgress: 0,
      settledTeaIndex: maxS,
    };
  }

  const seg = Math.floor(clamped);
  const localProgress = clamped - seg;
  const hasTouched = localProgress >= TOUCH_SCROLL_RATIO;

  const frameIndex = hasTouched
    ? TOUCH_CONTACT_FRAME +
      ((localProgress - TOUCH_SCROLL_RATIO) / (1 - TOUCH_SCROLL_RATIO)) *
        (FRAME_COUNT - 1 - TOUCH_CONTACT_FRAME)
    : (localProgress / TOUCH_SCROLL_RATIO) * TOUCH_CONTACT_FRAME;

  const colorProgress = hasTouched
    ? clamp((localProgress - TOUCH_SCROLL_RATIO) / (1 - TOUCH_SCROLL_RATIO), 0, 1)
    : 0;

  return {
    oldTeaIndex: seg,
    newTeaIndex: Math.min(maxS, seg + 1),
    localProgress,
    frameIndex: clamp(frameIndex, 0, FRAME_COUNT - 1),
    hasTouched,
    colorProgress,
    settledTeaIndex: colorProgress >= 0.5 ? Math.min(maxS, seg + 1) : seg,
  };
}

export function computeBackdropMixFromTouch(colorProgress: number): number {
  if (colorProgress <= 0) return 0;
  return smoothstep(0.0, 0.92, colorProgress);
}

/**
 * Touch-gated skin morph progress for a pixel located at normalized nose-to-tail u
 * (0 = nose, 1 = tail tip). Strictly 0 until colorProgress > 0 (after contact).
 */
export function computeSkinMixFromTouch(colorProgress: number, noseToTailU: number): number {
  if (colorProgress <= 0) return 0;
  const u = clamp(noseToTailU, 0, 1);
  return smoothstep(0.28 * u, 0.28 * u + 0.72, clamp(colorProgress, 0, 1));
}

export function computeBackdropMix(frameIndex: number): number {
  if (frameIndex <= TOUCH_CONTACT_FRAME) return 0;
  const colorProgress = clamp(
    (frameIndex - TOUCH_CONTACT_FRAME) / (FRAME_COUNT - 1 - TOUCH_CONTACT_FRAME),
    0,
    1
  );
  return computeBackdropMixFromTouch(colorProgress);
}

/**
 * Skin transition progress for a pixel located at normalized nose-to-tail u
 * (0 = nose, 1 = tail tip). Strictly 0 until frame >= TOUCH_CONTACT_FRAME (116).
 */
export function computeSkinMix(frameIndex: number, noseToTailU: number): number {
  if (frameIndex <= TOUCH_CONTACT_FRAME) return 0;
  const colorProgress = clamp(
    (frameIndex - TOUCH_CONTACT_FRAME) / (FRAME_COUNT - 1 - TOUCH_CONTACT_FRAME),
    0,
    1
  );
  return computeSkinMixFromTouch(colorProgress, noseToTailU);
}

export interface CardSwapState {
  readonly oldTranslateY: number;
  readonly oldOpacity: number;
  readonly newTranslateY: number;
  readonly newOpacity: number;
  readonly phase: 'old' | 'swapping' | 'new';
}

export function computeCardSwap(
  elapsedSecondsSince100: number | null,
  isUpright: boolean,
  viewportHeight: number
): CardSwapState {
  if (elapsedSecondsSince100 === null || elapsedSecondsSince100 < 0) {
    return { oldTranslateY: 0, oldOpacity: 1, newTranslateY: 0, newOpacity: 0, phase: 'old' };
  }

  const distance = isUpright ? 34 : Math.max(60, viewportHeight * 0.1);
  const pOld = clamp(elapsedSecondsSince100 / 0.2, 0, 1);
  const oldTranslateY = -distance * pOld * pOld;
  const oldOpacity = 1 - pOld;

  if (elapsedSecondsSince100 < 0.13) {
    return {
      oldTranslateY,
      oldOpacity,
      newTranslateY: 0.9 * distance,
      newOpacity: 0,
      phase: 'swapping',
    };
  }

  const sNew = elapsedSecondsSince100 - 0.13;
  const newOpacity = clamp(sNew / 0.3, 0, 1);
  const pRise = clamp(sNew / 0.62, 0, 1);
  const easedRise = 1 - Math.pow(1 - pRise, 3.2);
  const newTranslateY = 0.9 * distance * (1 - easedRise);

  return {
    oldTranslateY,
    oldOpacity,
    newTranslateY,
    newOpacity,
    phase: pRise >= 1 && newOpacity >= 1 ? 'new' : 'swapping',
  };
}

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface FlightStep {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly rotateDeg: number;
  readonly opacity: number;
}

/**
 * Computes one normalized step p ∈ [0, 1] along the cubic Bézier flight from
 * the card glass centre A into the navbar basket icon B.
 */
export function computeFlightStep(
  pRaw: number,
  startA: Point2D,
  targetB: Point2D,
  sourceGlassHeight: number,
  iconHeight: number
): FlightStep {
  const p = clamp(pRaw, 0, 1);
  const smoothP = p * p * (3 - 2 * p);
  const t = 0.55 * smoothP + 0.45 * p;

  const dx = targetB.x - startA.x;
  const dy = targetB.y - startA.y;

  const c1x = startA.x + 0.1 * dx;
  const c1y = startA.y + 0.8 * dy;
  const c2x = targetB.x + 0.04 * dx;
  const c2y = targetB.y - 4.2 * iconHeight;

  const inv = 1 - t;
  const inv2 = inv * inv;
  const inv3 = inv2 * inv;
  const t2 = t * t;
  const t3 = t2 * t;

  const x = inv3 * startA.x + 3 * inv2 * t * c1x + 3 * inv * t2 * c2x + t3 * targetB.x;
  const y = inv3 * startA.y + 3 * inv2 * t * c1y + 3 * inv * t2 * c2y + t3 * targetB.y;

  const targetScale = (0.75 * iconHeight) / Math.max(1, sourceGlassHeight);
  const scaleBlend = smoothstep(0.42, 1.0, t);
  const baseScale = mix(1, targetScale, scaleBlend);
  const arcBounce = 1 + 0.3 * Math.sin(Math.PI * Math.min(1, t / 0.8));
  const scale = baseScale * arcBounce;

  const rotateDeg = -14 * Math.sin(Math.PI * Math.min(1, t / 0.95));
  const opacity = t > 0.96 ? clamp((1 - t) / 0.04, 0, 1) : 1;

  return { x, y, scale, rotateDeg, opacity };
}

export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const delta = maxC - minC;
  let h = 0;
  if (delta > 1e-6) {
    if (maxC === r) h = ((g - b) / delta) % 6;
    else if (maxC === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = maxC > 1e-6 ? delta / maxC : 0;
  return [h, s, maxC];
}

export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hue < 60) [r1, g1, b1] = [c, x, 0];
  else if (hue < 120) [r1, g1, b1] = [x, c, 0];
  else if (hue < 180) [r1, g1, b1] = [0, c, x];
  else if (hue < 240) [r1, g1, b1] = [0, x, c];
  else if (hue < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return [r1 + m, g1 + m, b1 + m];
}

/** CPU reference implementation matching the fragment shader recolor step. */
export function recolorPixel(
  r: number,
  g: number,
  b: number,
  tint: TeaTint
): [number, number, number] {
  const [, s, m] = rgbToHsv(r, g, b);
  const w = smoothstep(0.12, 0.35, s);
  const newSat = clamp(s * tint.sat, 0, 1);
  const newVal = Math.min(1, m * mix(1, tint.bright, w));
  const [tr, tg, tb] = hsvToRgb(tint.hue, newSat, newVal);
  return [mix(r, tr, w), mix(g, tg, w), mix(b, tb, w)];
}

export function formatPrice(cents: number): string {
  const shillings = Math.round(cents / 100);
  return `KSh ${shillings.toLocaleString('en-US')}`;
}
