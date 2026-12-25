/**
 * Pure navigation, wraparound, responsive showcase geometry, and swipe gesture math
 * for the endlessly swipeable Mulwa Brews cocktail carousel.
 */

export type SlideDirection = 'next' | 'prev';

// Tuned for instant, effortless thumb flicks and responsive desktop drags.
export const SWIPE_DISTANCE_THRESHOLD_PX = 40;
export const SWIPE_VELOCITY_THRESHOLD_PX_MS = 0.28;
export const SWIPE_MAX_DRAG_PX = 240;
export const SWIPE_LOCK_THRESHOLD_PX = 5;
export const WHEEL_SWIPE_THRESHOLD_PX = 34;
export const WHEEL_SWIPE_COOLDOWN_MS = 220;

export interface ShowcaseMetrics {
  readonly mode: 'stacked' | 'side-by-side';
  readonly arrowSizePx: number;
  readonly asideWidthPx: number;
  readonly stagePaddingX: number;
  readonly stageGapPx: number;
  readonly panelWidthPx: number;
  readonly panelHeightPx: number;
  readonly isCompactLandscape: boolean;
  readonly arrowsOverlapPanel: boolean;
}

/**
 * Computes guaranteed non-overlapping dimensions for the comic panel stage,
 * left/right navigation arrows (>= 44px touch targets), and drink info column
 * across every screen size from 320px phones to ultrawide desktops.
 */
export function computeShowcaseMetrics(width: number, height: number): ShowcaseMetrics {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  // Portrait viewports stack vertically; every landscape viewport (including 568x320)
  // places >= 44px arrows in dedicated slots beside the comic panel with zero overlap.
  const mode: 'stacked' | 'side-by-side' = safeW < safeH ? 'stacked' : 'side-by-side';

  if (mode === 'stacked') {
    const arrowSizePx = 44;
    const stagePaddingX = safeW >= 600 ? 28 : 16;
    const isShort = safeH < 640;
    const navReserve = safeW >= 600 ? 78 : 66;
    const infoReserve = isShort ? 188 : safeW >= 600 ? 214 : 204;
    const availH = Math.max(180, safeH - navReserve - infoReserve);
    const availW = Math.max(180, safeW - stagePaddingX * 2);
    const maxH = Math.min(availH, safeH * (safeW >= 600 ? 0.64 : 0.62));
    const aspect = 3 / 4;

    let panelHeightPx = maxH;
    let panelWidthPx = panelHeightPx * aspect;
    if (panelWidthPx > availW) {
      panelWidthPx = availW;
      panelHeightPx = panelWidthPx / aspect;
    }

    return {
      mode,
      arrowSizePx,
      asideWidthPx: availW,
      stagePaddingX,
      stageGapPx: 0,
      panelWidthPx: Math.floor(panelWidthPx),
      panelHeightPx: Math.floor(panelHeightPx),
      isCompactLandscape: false,
      arrowsOverlapPanel: false,
    };
  }

  const isCompactLandscape = safeH < 540;
  const isTinyLandscape = safeW < 640;
  const arrowSizePx = safeW >= 1024 ? 48 : 44;
  const stagePaddingX = isTinyLandscape ? 12 : isCompactLandscape ? 16 : safeW >= 1200 ? 52 : 24;
  const asideWidthPx = isTinyLandscape
    ? 192
    : isCompactLandscape
      ? Math.min(250, Math.max(200, Math.round(safeW * 0.3)))
      : safeW >= 1200
        ? 356
        : safeW >= 960
          ? 308
          : 248;
  const stageGapPx = isTinyLandscape ? 12 : isCompactLandscape ? 16 : safeW >= 1200 ? 40 : 22;
  const arrowGutterPx = isTinyLandscape ? 4 : safeW >= 1024 ? 12 : 6;

  const trackAvailW = Math.max(
    140,
    safeW - stagePaddingX * 2 - asideWidthPx - stageGapPx - arrowSizePx * 2 - arrowGutterPx * 2
  );
  const navReserve = isCompactLandscape ? 52 : 68;
  const bottomReserve = isCompactLandscape ? 12 : 48;
  const trackAvailH = Math.max(180, safeH - navReserve - bottomReserve);
  const maxH = Math.min(trackAvailH, 760);
  const aspect = 3 / 4;

  let panelHeightPx = maxH;
  let panelWidthPx = panelHeightPx * aspect;
  if (panelWidthPx > trackAvailW) {
    panelWidthPx = trackAvailW;
    panelHeightPx = panelWidthPx / aspect;
  }

  return {
    mode,
    arrowSizePx,
    asideWidthPx,
    stagePaddingX,
    stageGapPx,
    panelWidthPx: Math.floor(panelWidthPx),
    panelHeightPx: Math.floor(panelHeightPx),
    isCompactLandscape,
    arrowsOverlapPanel: panelWidthPx > trackAvailW + 0.5,
  };
}

/**
 * Wraps any integer index cleanly into [0, count - 1].
 */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((Math.round(index) % count) + count) % count;
}

/**
 * Steps forward (+1) or backward (-1) with seamless circular wraparound.
 */
export function stepIndex(current: number, delta: number, count: number): number {
  return wrapIndex(current + delta, count);
}

/**
 * Returns the wrapped previous and next indices so drag previews seamlessly
 * bridge across both ends of the drink catalog forever.
 */
export function getAdjacentIndices(
  activeIndex: number,
  count: number
): { prevIndex: number; nextIndex: number } {
  if (count <= 1) return { prevIndex: 0, nextIndex: 0 };
  return {
    prevIndex: wrapIndex(activeIndex - 1, count),
    nextIndex: wrapIndex(activeIndex + 1, count),
  };
}

/**
 * Determines the natural slide direction when jumping from one index to another.
 * Handles circular wraparound (e.g. 28 -> 0 is 'next', 0 -> 28 is 'prev').
 */
export function resolveSlideDirection(
  fromIndex: number,
  toIndex: number,
  count: number
): SlideDirection {
  if (count <= 1 || fromIndex === toIndex) return 'next';
  const from = wrapIndex(fromIndex, count);
  const to = wrapIndex(toIndex, count);
  const forward = (to - from + count) % count;
  const backward = (from - to + count) % count;
  return forward <= backward ? 'next' : 'prev';
}

/**
 * Applies gentle damping to raw pointer drag distance so the card feels weighty
 * and connected to the finger or cursor.
 */
export function computeDragTransform(rawDeltaX: number): {
  offsetX: number;
  rotateDeg: number;
} {
  const clamped = Math.max(-SWIPE_MAX_DRAG_PX, Math.min(SWIPE_MAX_DRAG_PX, rawDeltaX));
  const sign = clamped < 0 ? -1 : 1;
  const abs = Math.abs(clamped);
  const resisted = abs <= 90 ? abs : 90 + (abs - 90) * 0.52;
  const offsetX = sign * resisted;
  const rotateDeg = Math.max(-6, Math.min(6, (offsetX / 180) * 5.2));
  return { offsetX, rotateDeg };
}

/**
 * Computes continuous infinite-carousel drag tracking and reveal progress [0, 1]
 * for peeking adjacent slides and live backdrop cross-fading.
 */
export function computeInfiniteDragProgress(
  rawDeltaX: number,
  stageWidthPx: number
): {
  offsetX: number;
  rotateDeg: number;
  progress: number;
  peekDirection: SlideDirection | null;
} {
  const safeWidth = Math.max(220, stageWidthPx);
  const maxOffset = Math.min(safeWidth * 0.85, 460);
  const sign = rawDeltaX < 0 ? -1 : 1;
  const abs = Math.abs(rawDeltaX);
  const damped = abs <= safeWidth * 0.5 ? abs : safeWidth * 0.5 + (abs - safeWidth * 0.5) * 0.65;
  const offsetX = sign * Math.min(maxOffset, damped);
  const rotateDeg = Math.max(-4.5, Math.min(4.5, (offsetX / safeWidth) * 6));
  const progress = Math.min(1, Math.abs(offsetX) / Math.max(130, safeWidth * 0.36));
  const peekDirection: SlideDirection | null =
    Math.abs(rawDeltaX) < 1 ? null : rawDeltaX < 0 ? 'next' : 'prev';
  return { offsetX, rotateDeg, progress, peekDirection };
}

/**
 * Evaluates a completed pointer swipe and returns the navigation step:
 *   +1 -> advance to next drink (swiped left)
 *   -1 -> go to previous drink (swiped right)
 *    0 -> snap back without switching
 */
export function evaluateSwipeCommit(
  deltaX: number,
  deltaY: number,
  durationMs: number
): -1 | 0 | 1 {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  // Ignore predominantly vertical scroll gestures
  if (absY > absX * 1.2 && absX < SWIPE_DISTANCE_THRESHOLD_PX) {
    return 0;
  }
  const safeDuration = Math.max(12, durationMs);
  const velocity = absX / safeDuration;
  const committed =
    absX >= SWIPE_DISTANCE_THRESHOLD_PX ||
    (absX >= 22 && velocity >= SWIPE_VELOCITY_THRESHOLD_PX_MS);

  if (!committed) return 0;
  return deltaX < 0 ? 1 : -1;
}

/**
 * Formats a zero-padded 1-based slide counter (e.g. "01", "39").
 */
export function formatSlideNumber(index: number, count: number): string {
  const safeCount = Math.max(1, count);
  const human = wrapIndex(index, safeCount) + 1;
  return human < 10 ? `0${human}` : `${human}`;
}
