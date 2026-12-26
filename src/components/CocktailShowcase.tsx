/**
 * Mulwa Brews — Infinite Newspaper Comic Cocktail Showcase
 * Responsive, zero-overlap arrows & ultra-fast swipe/drag across every screen size.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  computeInfiniteDragProgress,
  computeShowcaseMetrics,
  evaluateSwipeCommit,
  formatSlideNumber,
  getAdjacentIndices,
  SWIPE_LOCK_THRESHOLD_PX,
  WHEEL_SWIPE_COOLDOWN_MS,
  WHEEL_SWIPE_THRESHOLD_PX,
  type SlideDirection,
} from '../lib/carousel';
import { getDrinkVisualTheme } from '../lib/drinkPhotos';
import { formatPrice, type SceneLayout } from '../lib/math';
import { getCocktailPath } from '../lib/routes';
import type { TeaDefinition } from '../lib/teas';
import { DrinkPhoto } from './DrinkPhoto';
import { BasketIcon } from './Icons';

/** Ultra-subtle outer edge feather so 1-digit rounding dissolves invisibly without softening any glass rim, stem, or garnish */
const PHOTO_FEATHER_MASK =
  'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.75) 3.5%, #000 8%, #000 92%, rgba(0,0,0,0.75) 96.5%, transparent 100%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.8) 3%, #000 7%, #000 93%, rgba(0,0,0,0.8) 97%, transparent 100%)';

const SLOSH_BUBBLES: readonly { left: string; top: string; size: number; delayMs: number }[] = [
  { left: '43%', top: '53%', size: 5, delayMs: 20 },
  { left: '51%', top: '56%', size: 4, delayMs: 85 },
  { left: '56%', top: '51%', size: 6, delayMs: 50 },
  { left: '46%', top: '49%', size: 3.5, delayMs: 130 },
  { left: '54%', top: '47%', size: 4.5, delayMs: 105 },
];

interface CocktailShowcaseProps {
  drinks: readonly TeaDefinition[];
  activeIndex: number;
  direction: SlideDirection;
  transitionSeq: number;
  layout: SceneLayout;
  reducedMotion: boolean;
  addBtnRef: React.RefObject<HTMLButtonElement | null>;
  onSelectIndex: (index: number, explicitDirection?: SlideDirection) => void;
  onAddCurrentDrink: () => void;
  onNavigateToDrink: (slug: string) => void;
}

interface OutgoingSlide {
  drink: TeaDefinition;
  direction: SlideDirection;
  seq: number;
}

interface DragState {
  offsetX: number;
  rotateDeg: number;
  progress: number;
  peekDirection: SlideDirection | null;
}

const NEUTRAL_DRAG: DragState = {
  offsetX: 0,
  rotateDeg: 0,
  progress: 0,
  peekDirection: null,
};

export const CocktailShowcase: React.FC<CocktailShowcaseProps> = ({
  drinks,
  activeIndex,
  direction,
  transitionSeq,
  layout,
  reducedMotion,
  addBtnRef,
  onSelectIndex,
  onAddCurrentDrink,
  onNavigateToDrink,
}) => {
  const metrics = useMemo(
    () => computeShowcaseMetrics(layout.width, layout.height),
    [layout.width, layout.height]
  );
  const isStacked = metrics.mode === 'stacked';
  const count = drinks.length;
  const currentDrink = drinks[activeIndex] ?? drinks[0];
  const currentTheme = getDrinkVisualTheme(currentDrink);
  const { prevIndex, nextIndex } = getAdjacentIndices(activeIndex, count);
  const prevDrink = drinks[prevIndex] ?? currentDrink;
  const nextDrink = drinks[nextIndex] ?? currentDrink;
  const prevTheme = getDrinkVisualTheme(prevDrink);
  const nextTheme = getDrinkVisualTheme(nextDrink);

  const [outgoing, setOutgoing] = useState<OutgoingSlide | null>(null);
  const [replaySeq, setReplaySeq] = useState(0);
  const [shakeMode, setShakeMode] = useState<'initial' | 'switch' | 'replay'>('initial');
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [drag, setDrag] = useState<DragState>(NEUTRAL_DRAG);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const prevDrinkRef = useRef<TeaDefinition>(currentDrink);
  const prevSeqRef = useRef<number>(transitionSeq);
  const outgoingTimerRef = useRef<number | null>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
    t: number;
    moved: boolean;
    stageWidth: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const wheelCooldownRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);

  // Preload adjacent slides during browser idle time so initial hero LCP gets full bandwidth.
  useEffect(() => {
    const preload = (offsets: readonly number[]) => {
      for (const offset of offsets) {
        const idx = (activeIndex + offset + count) % count;
        const drink = drinks[idx];
        if (!drink) continue;
        const theme = getDrinkVisualTheme(drink);
        const img = new Image();
        img.decoding = 'async';
        img.fetchPriority = 'low';
        img.src = theme.photoSrc;
      }
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let cancelled = false;
    const nearTimer = window.setTimeout(() => {
      if (!cancelled) preload([-1, 1]);
    }, 180);
    let farIdleId: number | null = null;
    let farTimer: number | null = null;
    if (typeof w.requestIdleCallback === 'function') {
      farIdleId = w.requestIdleCallback(
        () => {
          if (!cancelled) preload([-2, 2, -3, 3]);
        },
        { timeout: 1200 }
      );
    } else {
      farTimer = window.setTimeout(() => {
        if (!cancelled) preload([-2, 2, -3, 3]);
      }, 650);
    }
    return () => {
      cancelled = true;
      window.clearTimeout(nearTimer);
      if (farIdleId !== null && typeof w.cancelIdleCallback === 'function') {
        w.cancelIdleCallback(farIdleId);
      }
      if (farTimer !== null) {
        window.clearTimeout(farTimer);
      }
    };
  }, [activeIndex, count, drinks]);

  // Trigger crisp outgoing card whenever the active drink changes.
  useEffect(() => {
    if (transitionSeq === prevSeqRef.current) return;
    prevSeqRef.current = transitionSeq;
    setShakeMode('switch');

    const prevItem = prevDrinkRef.current;
    prevDrinkRef.current = currentDrink;

    if (prevItem.id === currentDrink.id || reducedMotion) {
      setOutgoing(null);
      return;
    }

    setOutgoing({ drink: prevItem, direction, seq: transitionSeq });
    if (outgoingTimerRef.current !== null) {
      window.clearTimeout(outgoingTimerRef.current);
    }
    outgoingTimerRef.current = window.setTimeout(() => {
      setOutgoing(null);
      outgoingTimerRef.current = null;
    }, 200);

    return () => {
      if (outgoingTimerRef.current !== null) {
        window.clearTimeout(outgoingTimerRef.current);
        outgoingTimerRef.current = null;
      }
    };
  }, [currentDrink, direction, reducedMotion, transitionSeq]);

  useEffect(() => {
    return () => {
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, []);

  const handleStep = useCallback(
    (delta: 1 | -1) => {
      const targetIdx = (activeIndex + delta + count) % count;
      onSelectIndex(targetIdx, delta > 0 ? 'next' : 'prev');
    },
    [activeIndex, count, onSelectIndex]
  );

  const handleReplayShake = useCallback(() => {
    if (reducedMotion) return;
    setShakeMode('replay');
    setReplaySeq((n) => n + 1);
  }, [reducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const stageWidth = stageRef.current?.clientWidth || metrics.panelWidthPx || 360;
    dragStartRef.current = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      moved: false,
      stageWidth,
    };
    suppressClickRef.current = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some synthetic events may reject pointer capture.
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start || start.pointerId !== e.pointerId) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (!start.moved && Math.abs(dx) >= SWIPE_LOCK_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 0.8) {
      start.moved = true;
      setIsDragging(true);
    }

    if (start.moved) {
      setDrag(computeInfiniteDragProgress(dx, start.stageWidth));
    }
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const start = dragStartRef.current;
    if (!start || start.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Capture may already be released on cancel.
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = performance.now() - start.t;
    const wasMoved = start.moved;

    dragStartRef.current = null;
    setIsDragging(false);
    setDrag(NEUTRAL_DRAG);

    if (wasMoved) {
      suppressClickRef.current = true;
    }

    if (!cancelled) {
      const commit = evaluateSwipeCommit(dx, dy, dt);
      if (commit !== 0) {
        handleStep(commit);
      }
    }
  };

  // Effortless endless horizontal trackpad / shift-wheel swiping on desktop & laptops.
  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    const horizontal =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
          ? e.deltaY
          : 0;
    if (Math.abs(horizontal) < 2) return;

    const now = performance.now();
    if (now < wheelCooldownRef.current) return;

    wheelAccumRef.current += horizontal;
    if (wheelResetTimerRef.current !== null) {
      window.clearTimeout(wheelResetTimerRef.current);
    }
    wheelResetTimerRef.current = window.setTimeout(() => {
      wheelAccumRef.current = 0;
    }, 150);

    if (Math.abs(wheelAccumRef.current) >= WHEEL_SWIPE_THRESHOLD_PX) {
      const step: 1 | -1 = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      wheelCooldownRef.current = now + WHEEL_SWIPE_COOLDOWN_MS;
      handleStep(step);
    }
  };

  const handlePhotoClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    handleReplayShake();
  };

  const markFailed = useCallback((id: string) => {
    setFailedSrcs((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const activeAnimClass = reducedMotion
    ? 'mb-fade-swap'
    : shakeMode === 'initial'
      ? 'mb-initial-settle'
      : shakeMode === 'replay'
        ? 'mb-slosh-replay'
        : direction === 'next'
          ? 'mb-slosh-enter-next'
          : 'mb-slosh-enter-prev';

  const showLiquidFx = !reducedMotion && shakeMode !== 'initial' && !isDragging;
  const activeAnimKey = `${currentDrink.id}-${transitionSeq}-${replaySeq}`;
  const dragSkewDeg = Math.max(-2.2, Math.min(2.2, -drag.rotateDeg * 0.42));

  const panelBoxStyle: React.CSSProperties = {
    width: `${metrics.panelWidthPx}px`,
    height: `${metrics.panelHeightPx}px`,
    maxWidth: '100%',
    maxHeight: '100%',
  };

  const peekDrink =
    drag.peekDirection === 'next'
      ? nextDrink
      : drag.peekDirection === 'prev'
        ? prevDrink
        : null;
  const peekTheme =
    drag.peekDirection === 'next'
      ? nextTheme
      : drag.peekDirection === 'prev'
        ? prevTheme
        : null;
  const peekGapPx = Math.max(metrics.panelWidthPx * 0.92, 220);
  const peekTranslateX =
    drag.peekDirection === 'next'
      ? peekGapPx + drag.offsetX
      : drag.peekDirection === 'prev'
        ? -peekGapPx + drag.offsetX
        : 0;

  return (
    <main
      aria-label="Bar cocktail showcase"
      onWheel={handleWheel}
      className="relative w-full h-[100dvh] overflow-hidden select-none transition-colors duration-200"
      style={{
        backgroundColor: currentTheme.baseHex,
      }}
      data-active-drink={currentDrink.id}
      data-layout-mode={metrics.mode}
      data-shake-seq={transitionSeq + replaySeq}
    >
      {/* Live cross-fading neighbor backdrop while dragging so even the wraparound wall blends infinitely */}
      {peekTheme && drag.progress > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundColor: peekTheme.baseHex,
            opacity: Math.min(0.95, drag.progress * 0.95),
            transition: isDragging ? 'none' : 'opacity 200ms ease-out',
          }}
        />
      )}

      {/* Main Stage: Zero-overlap flex geometry on every screen size */}
      <div
        className={`relative z-10 w-full h-full flex ${
          isStacked
            ? 'flex-col items-center justify-between'
            : 'flex-row items-center justify-center'
        }`}
        style={{
          paddingLeft: `${metrics.stagePaddingX}px`,
          paddingRight: `${metrics.stagePaddingX}px`,
          paddingTop: isStacked
            ? layout.width >= 600
              ? '76px'
              : '64px'
            : metrics.isCompactLandscape
              ? '52px'
              : '66px',
          paddingBottom: isStacked
            ? 'max(16px, env(safe-area-inset-bottom))'
            : metrics.isCompactLandscape
              ? 'max(10px, env(safe-area-inset-bottom))'
              : '44px',
        }}
      >
        {/* Interactive Infinite Swipeable Drink Stage */}
        <section
          aria-roledescription="carousel"
          aria-label={`${currentDrink.name} photograph`}
          className={`relative flex items-center justify-center ${
            isStacked ? 'w-full flex-1 min-h-0' : 'flex-1 h-full min-w-0 max-w-[820px]'
          }`}
        >
          {/* Side-by-side Previous Arrow — dedicated flex slot guarantees zero overlap */}
          {!isStacked && (
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous drink"
              data-dir="prev"
              data-testid="carousel-arrow-prev"
              className="bb-carousel-arrow flex items-center justify-center cursor-pointer shrink-0 rounded-full z-20 mr-1.5 lg:mr-3"
              style={{
                width: `${metrics.arrowSizePx}px`,
                height: `${metrics.arrowSizePx}px`,
              }}
            >
              <ChevronLeft className="bb-carousel-chevron w-5 h-5" strokeWidth={1.9} />
            </button>
          )}

          {/* Infinite Swipe / Drag Track */}
          <div
            ref={stageRef}
            data-testid="cocktail-swipe-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => finishPointerDrag(e, false)}
            onPointerCancel={(e) => finishPointerDrag(e, true)}
            onClick={handlePhotoClick}
            role="button"
            tabIndex={0}
            aria-label={`${currentDrink.name}. Swipe left or right forever to switch drinks, or click to swirl.`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleReplayShake();
              }
            }}
            className={`relative flex items-center justify-center flex-1 min-w-0 h-full overflow-visible focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b0d07] ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{
              touchAction: 'pan-y',
            }}
          >
            {/* Outgoing Drink Photo */}
            {outgoing && !isDragging && (
              <div
                key={`out-${outgoing.drink.id}-${outgoing.seq}`}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
                  outgoing.direction === 'next' ? 'mb-slide-out-left' : 'mb-slide-out-right'
                }`}
              >
                <div className="shrink-0 overflow-hidden" style={panelBoxStyle}>
                  <DrinkPhoto
                    theme={getDrinkVisualTheme(outgoing.drink)}
                    fallbackSrc={outgoing.drink.glass.src}
                    useFallback={Boolean(failedSrcs[outgoing.drink.id])}
                    alt=""
                    feathered
                    featherMask={PHOTO_FEATHER_MASK}
                  />
                </div>
              </div>
            )}

            {/* Peeking Infinite Neighbor Drink (bridges drink 39 <-> drink 1 continuously while dragging) */}
            {peekDrink && peekTheme && drag.progress > 0.01 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `translate3d(${peekTranslateX}px, 0, 0) scale(${0.92 + drag.progress * 0.08}) rotate(${
                    drag.peekDirection === 'next'
                      ? (1 - drag.progress) * 2.8
                      : -(1 - drag.progress) * 2.8
                  }deg)`,
                  opacity: 0.4 + drag.progress * 0.6,
                  transition: isDragging
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
                }}
              >
                <div className="shrink-0 overflow-hidden" style={panelBoxStyle}>
                  <DrinkPhoto
                    theme={peekTheme}
                    fallbackSrc={peekDrink.glass.src}
                    useFallback={Boolean(failedSrcs[peekDrink.id])}
                    alt=""
                    feathered
                    featherMask={PHOTO_FEATHER_MASK}
                  />
                </div>
              </div>
            )}

            {/* Active Drag Wrapper */}
            <div
              className="relative flex items-center justify-center w-full h-full"
              style={{
                transform: `translate3d(${drag.offsetX}px, 0, 0) rotate(${drag.rotateDeg}deg) skewX(${dragSkewDeg}deg) scale(${
                  1 - drag.progress * 0.04
                })`,
                transformOrigin: '50% 88%',
                opacity: 1 - drag.progress * 0.2,
                transition: isDragging
                  ? 'none'
                  : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease',
              }}
            >
              {/* Active Drink Photo with Liquid-Slosh Pivot */}
              <div
                key={activeAnimKey}
                data-testid="active-drink-motion"
                className={`relative shrink-0 overflow-hidden will-change-transform ${activeAnimClass}`}
                style={{
                  ...panelBoxStyle,
                  transformOrigin: '50% 88%',
                }}
              >
                <DrinkPhoto
                  theme={currentTheme}
                  fallbackSrc={currentDrink.glass.src}
                  useFallback={Boolean(failedSrcs[currentDrink.id])}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  feathered
                  featherMask={PHOTO_FEATHER_MASK}
                  onError={() => markFailed(currentDrink.id)}
                />

                {/* Transient liquid meniscus ripple, rising micro-bubbles & diagonal gleam on switch/tap */}
                {showLiquidFx && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{
                      maskImage: PHOTO_FEATHER_MASK,
                      WebkitMaskImage: PHOTO_FEATHER_MASK,
                      maskComposite: 'intersect',
                      WebkitMaskComposite: 'source-in',
                    }}
                  >
                    <svg
                      viewBox="0 0 120 26"
                      className={`absolute left-[31%] top-[44%] w-[38%] h-auto ${
                        direction === 'next' ? 'mb-meniscus-next' : 'mb-meniscus-prev'
                      }`}
                      fill="none"
                    >
                      <path
                        d="M6 15 C 28 5, 50 22, 74 11 C 92 3, 106 16, 114 13"
                        stroke="rgba(255, 250, 240, 0.72)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M14 20 C 38 11, 58 24, 84 16 C 98 11, 106 18, 112 17"
                        stroke="rgba(255, 250, 240, 0.36)"
                        strokeWidth="1.1"
                        strokeLinecap="round"
                      />
                    </svg>

                    {SLOSH_BUBBLES.map((bubble, i) => (
                      <span
                        key={i}
                        className="mb-bubble-rise absolute rounded-full"
                        style={{
                          left: bubble.left,
                          top: bubble.top,
                          width: `${bubble.size}px`,
                          height: `${bubble.size}px`,
                          background: 'rgba(255, 251, 242, 0.78)',
                          border: '0.5px solid rgba(255, 255, 255, 0.9)',
                          animationDelay: `${bubble.delayMs}ms`,
                          opacity: 0,
                        }}
                      />
                    ))}

                    <span
                      className="mb-glass-gleam absolute inset-y-[18%] left-[12%] w-[26%]"
                      style={{
                        background:
                          'linear-gradient(to right, rgba(255,252,245,0) 0%, rgba(255,252,245,0.42) 50%, rgba(255,252,245,0) 100%)',
                        opacity: 0,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Side-by-side Next Arrow — dedicated flex slot guarantees zero overlap */}
          {!isStacked && (
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next drink"
              data-dir="next"
              data-testid="carousel-arrow-next"
              className="bb-carousel-arrow flex items-center justify-center cursor-pointer shrink-0 rounded-full z-20 ml-1.5 lg:ml-3"
              style={{
                width: `${metrics.arrowSizePx}px`,
                height: `${metrics.arrowSizePx}px`,
              }}
            >
              <ChevronRight className="bb-carousel-chevron w-5 h-5" strokeWidth={1.9} />
            </button>
          )}
        </section>

        {/* Seamless Drink Info — sits directly on the backdrop with zero box */}
        <aside
          aria-label={`${currentDrink.name} details`}
          className="relative z-20 bg-transparent text-[#2b0d07] shrink-0"
          style={{
            width: isStacked ? '100%' : `${metrics.asideWidthPx}px`,
            marginLeft: isStacked ? 0 : `${metrics.stageGapPx}px`,
            paddingTop: isStacked ? '12px' : 0,
          }}
        >
          <div
            key={`dossier-${currentDrink.id}`}
            className={
              reducedMotion
                ? ''
                : direction === 'next'
                  ? 'mb-dossier-enter-next'
                  : 'mb-dossier-enter-prev'
            }
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-[0.04em] text-[#2b0d07]/68">
              <div className="flex items-center gap-1.5 truncate">
                <span>{currentDrink.strength}</span>
                {!isStacked && !metrics.isCompactLandscape && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{currentDrink.glassType}</span>
                  </>
                )}
              </div>
              <span className="font-display font-bold tabular-nums tracking-[0.06em] shrink-0">
                {formatSlideNumber(activeIndex, count)} / {formatSlideNumber(count - 1, count)}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3 mt-1.5">
              <h1
                className={`font-display font-extrabold tracking-tight leading-[1.04] m-0 text-[#2b0d07] [text-wrap:balance] ${
                  isStacked
                    ? 'text-[22px] sm:text-[26px]'
                    : metrics.isCompactLandscape
                      ? 'text-[22px]'
                      : 'text-[28px] lg:text-[34px]'
                }`}
              >
                <a
                  href={getCocktailPath(currentDrink.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateToDrink(currentDrink.slug);
                  }}
                  aria-label={`View ${currentDrink.name} details`}
                  data-testid="showcase-drink-link"
                  className="text-inherit no-underline hover:underline decoration-2 underline-offset-4 hover:text-[#2b0d07]/80 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b0d07]"
                >
                  {currentDrink.name}
                </a>
              </h1>
              <span className="font-display font-bold text-sm sm:text-base lg:text-lg tabular-nums whitespace-nowrap shrink-0 text-[#2b0d07]">
                {formatPrice(currentDrink.priceCents)}
              </span>
            </div>

            <p
              className={`font-normal text-[#2b0d07]/78 mb-0 ${
                isStacked || metrics.isCompactLandscape ? 'text-[13px] mt-1' : 'text-[14px] mt-2'
              }`}
            >
              {currentDrink.cardSub}
            </p>

            <div className={`flex items-center gap-2.5 ${isStacked || metrics.isCompactLandscape ? 'mt-3' : 'mt-5'}`}>
              <button
                ref={addBtnRef}
                type="button"
                onClick={onAddCurrentDrink}
                className={`bb-btn-sharp h-11 px-5 sm:px-6 inline-flex items-center justify-center gap-2 text-xs font-display font-bold uppercase tracking-[0.08em] cursor-pointer whitespace-nowrap ${
                  isStacked ? 'flex-1' : ''
                }`}
              >
                <span>Add to tab</span>
                <BasketIcon className="w-3.5 h-3.5" />
              </button>

              {isStacked && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous drink"
                    data-testid="carousel-arrow-prev-mobile"
                    className="bb-carousel-arrow-mobile w-11 h-11 inline-flex items-center justify-center rounded-full cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.9} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next drink"
                    data-testid="carousel-arrow-next-mobile"
                    className="bb-carousel-arrow-mobile w-11 h-11 inline-flex items-center justify-center rounded-full cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.9} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Desktop Progress Hairline & Credit (hidden on short landscape phones for max breathing room) */}
      {!isStacked && !metrics.isCompactLandscape && (
        <>
          <div
            className="fixed left-1/2 -translate-x-1/2 z-20 flex items-center"
            style={{ bottom: `max(24px, env(safe-area-inset-bottom))` }}
            role="progressbar"
            aria-label="Drink showcase progress"
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={activeIndex + 1}
          >
            <div className="relative w-[160px] h-[2px] bg-[#2b0d07]/16 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 w-full bg-[#2b0d07]/72 origin-left transition-transform duration-200 ease-out"
                style={{
                  transform: `scaleX(${(activeIndex + 1) / count})`,
                }}
              />
            </div>
          </div>

          <div
            className="fixed left-6 lg:left-14 z-20 pointer-events-none font-display text-[11px] uppercase tracking-[0.08em] text-[#2b0d07]/52 whitespace-nowrap"
            style={{ bottom: `max(22px, env(safe-area-inset-bottom))` }}
          >
            Swipe infinitely or use arrows
          </div>

          <div
            className="fixed right-6 lg:right-14 z-20 pointer-events-none font-body text-[11px] text-[#2b0d07]/52 whitespace-nowrap"
            style={{ bottom: `max(22px, env(safe-area-inset-bottom))` }}
          >
            By <strong className="font-semibold text-[#2b0d07]/74">MULWA</strong>
          </div>
        </>
      )}
    </main>
  );
};
