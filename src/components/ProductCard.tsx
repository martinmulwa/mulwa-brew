/**
 * Mulwa Brews — Frameless Editorial Stage Order Bar
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { computeCardSwap, formatPrice, type SceneLayout } from '../lib/math';
import { TEAS, type TeaDefinition } from '../lib/teas';
import type { CardSwapPayload } from './MulwaScene';
import { BasketIcon } from './Icons';

export interface ProductCardHandle {
  applySwap: (state: CardSwapPayload) => void;
}

interface ProductCardProps {
  ref?: React.Ref<ProductCardHandle>;
  layout: SceneLayout;
  onBuy: (tea: TeaDefinition, sourceRect: DOMRect) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ ref, layout, onBuy }) => {
  const [dippingIdx, setDippingIdx] = useState<number | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const glassWrapRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dipTimerRef = useRef<number | null>(null);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const lastSwapRef = useRef<CardSwapPayload>({
    oldTeaIndex: 0,
    newTeaIndex: 1,
    elapsedSecondsSince100: null,
  });

  const applySwapToDom = (state: CardSwapPayload) => {
    lastSwapRef.current = state;
    const curLayout = layoutRef.current;
    const swap = computeCardSwap(state.elapsedSecondsSince100, curLayout.isUpright, curLayout.height);
    const activeIdx =
      swap.phase === 'new' || (swap.phase === 'swapping' && swap.newOpacity >= swap.oldOpacity)
        ? state.newTeaIndex
        : state.oldTeaIndex;

    for (let idx = 0; idx < TEAS.length; idx++) {
      const el = itemRefs.current[idx];
      if (!el) continue;

      let translateY = 0;
      let opacity = 0;
      if (idx === state.oldTeaIndex && idx !== state.newTeaIndex) {
        translateY = swap.oldTranslateY;
        opacity = swap.oldOpacity;
      } else if (idx === state.newTeaIndex && swap.phase !== 'old') {
        translateY = swap.newTranslateY;
        opacity = swap.newOpacity;
      } else if (idx === state.oldTeaIndex) {
        translateY = 0;
        opacity = 1;
      }

      const isInteractive = idx === activeIdx;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      el.style.pointerEvents = isInteractive ? 'auto' : 'none';
      el.setAttribute('aria-hidden', String(!isInteractive));
      const btn = el.querySelector('button');
      if (btn) btn.tabIndex = isInteractive ? 0 : -1;
    }
  };

  useImperativeHandle(ref, () => ({
    applySwap: applySwapToDom,
  }));

  useEffect(() => {
    applySwapToDom(lastSwapRef.current);
  }, [layout.isUpright, layout.height]);

  useEffect(() => {
    return () => {
      if (dipTimerRef.current !== null) {
        window.clearTimeout(dipTimerRef.current);
      }
    };
  }, []);

  const { isUpright, u, cardWidth, cardHeight, width, height } = layout;
  const isShortLandscape = !isUpright && height < 520;
  const isPortraitTablet = isUpright && width >= 600;
  const isCompactPhone = isUpright && !isPortraitTablet && height < 640;

  // Open frameless editorial bar: sharp ink top rule, zero rounded box container.
  const barStyle: React.CSSProperties = isUpright
    ? {
        left: isPortraitTablet ? '24px' : '16px',
        right: isPortraitTablet ? undefined : '16px',
        bottom: `max(${isPortraitTablet ? 26 : 24}px, env(safe-area-inset-bottom))`,
        width: isPortraitTablet ? `${cardWidth}px` : undefined,
        height: `${cardHeight}px`,
        borderTop: '2px solid #2b0d07',
      }
    : {
        left: `${isShortLandscape ? 18 : Math.max(22, 42 * u)}px`,
        bottom: `max(${isShortLandscape ? 14 : Math.max(22, 34 * u)}px, env(safe-area-inset-bottom))`,
        width: `${cardWidth}px`,
        height: `${cardHeight}px`,
        borderTop: '2px solid #2b0d07',
      };

  const titleSize = isShortLandscape
    ? 17
    : isUpright
      ? isPortraitTablet
        ? 23
        : isCompactPhone
          ? 18
          : 20
      : Math.max(20, Math.min(27, 24 * u));
  const subSize = isShortLandscape
    ? 11.5
    : isUpright
      ? isPortraitTablet
        ? 13
        : isCompactPhone
          ? 11.5
          : 12.5
      : Math.max(12, Math.min(14.5, 13.5 * u));
  const btnHeight = isShortLandscape
    ? 32
    : isUpright
      ? isPortraitTablet
        ? 38
        : isCompactPhone
          ? 34
          : 36
      : Math.max(36, Math.min(44, 40 * u));
  const glassBoxW = isShortLandscape
    ? 50
    : isUpright
      ? isPortraitTablet
        ? 74
        : isCompactPhone
          ? 52
          : 62
      : Math.max(66, Math.min(92, 82 * u));
  const glassBoxH = Math.max(68, cardHeight - (isShortLandscape ? 14 : 20));

  const handleBuyClick = (idx: number) => {
    const tea = TEAS[idx];
    const wrap = glassWrapRefs.current[idx];
    const rect = wrap
      ? wrap.getBoundingClientRect()
      : new DOMRect(layout.isUpright ? 36 : 70, layout.height - 180, glassBoxW, glassBoxH);

    setDippingIdx(null);
    window.requestAnimationFrame(() => {
      setDippingIdx(idx);
      if (dipTimerRef.current !== null) window.clearTimeout(dipTimerRef.current);
      dipTimerRef.current = window.setTimeout(() => setDippingIdx(null), 440);
    });

    onBuy(tea, rect);
  };

  return (
    <section
      aria-label="Featured cocktail"
      className="fixed z-20 bb-anim-card"
      style={barStyle}
    >
      {TEAS.map((tea, idx) => {
        const isFirst = idx === 0;
        return (
          <div
            key={tea.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            aria-hidden={!isFirst}
            className="absolute inset-0 flex items-center"
            style={{
              opacity: isFirst ? 1 : 0,
              transform: 'translate3d(0, 0px, 0)',
              pointerEvents: isFirst ? 'auto' : 'none',
              paddingTop: isShortLandscape ? '6px' : '12px',
              paddingBottom: '2px',
              gap: isShortLandscape ? '12px' : isUpright ? '14px' : '18px',
              willChange: 'transform, opacity',
            }}
          >
            {/* Unboxed studio cocktail silhouette */}
            <div
              ref={(el) => {
                glassWrapRefs.current[idx] = el;
              }}
              className={`shrink-0 flex items-end justify-center ${
                dippingIdx === idx ? 'bb-glass-dip' : ''
              }`}
              style={{
                width: `${glassBoxW}px`,
                height: `${glassBoxH}px`,
              }}
            >
              <img
                src={tea.glass.src}
                alt={tea.name}
                draggable={false}
                className="w-auto object-contain block drop-shadow-[0_6px_12px_rgba(43,13,7,0.18)]"
                style={{ height: `${Math.round(tea.glass.cardScale * 100)}%`, maxWidth: '100%' }}
              />
            </div>

            {/* Clean open-canvas typography + razor-sharp order CTA */}
            <div className="flex flex-col justify-center min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <div
                  className="font-display font-extrabold leading-none tracking-tight truncate"
                  style={{ fontSize: `${titleSize}px`, color: '#2b0d07' }}
                >
                  {tea.name}
                </div>
                <span
                  className="font-display font-bold tabular-nums whitespace-nowrap shrink-0"
                  style={{
                    fontSize: `${isShortLandscape ? 13 : isUpright ? 14 : Math.max(14, Math.min(16.5, 15.5 * u))}px`,
                    color: '#2b0d07',
                  }}
                >
                  {formatPrice(tea.priceCents)}
                </span>
              </div>

              <div
                className="font-body font-medium leading-snug truncate"
                style={{
                  fontSize: `${subSize}px`,
                  color: 'rgba(43, 13, 7, 0.72)',
                  marginTop: '4px',
                }}
              >
                {tea.cardSub}
              </div>

              <div
                className="flex items-center gap-3"
                style={{ marginTop: isShortLandscape ? '8px' : '11px' }}
              >
                <button
                  type="button"
                  tabIndex={isFirst ? 0 : -1}
                  onClick={() => handleBuyClick(idx)}
                  className="bb-btn-sharp cursor-pointer font-display font-bold uppercase tracking-[0.06em] whitespace-nowrap inline-flex items-center justify-center gap-2 shrink-0"
                  style={{
                    height: `${btnHeight}px`,
                    paddingLeft: isShortLandscape ? '16px' : '22px',
                    paddingRight: isShortLandscape ? '16px' : '22px',
                    fontSize: `${isShortLandscape ? 11 : 12}px`,
                  }}
                >
                  <span>Order</span>
                  <BasketIcon className="w-3.5 h-3.5" />
                </button>
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.08em] opacity-55 truncate"
                  style={{ color: '#2b0d07' }}
                >
                  {tea.glassType}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};
