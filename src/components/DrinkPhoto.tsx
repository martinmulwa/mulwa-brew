/**
 * Mulwa Brews — Unified Studio Drink Media Renderer
 * Renders full-frame studio photography seamlessly alongside studio-lit cutouts
 * mounted on a dark slate & brushed brass coaster with sunlight liquid caustics.
 */

import React from 'react';
import type { DrinkVisualTheme } from '../lib/drinkPhotos';

interface DrinkPhotoProps {
  theme: DrinkVisualTheme;
  fallbackSrc?: string;
  useFallback?: boolean;
  alt?: string;
  feathered?: boolean;
  featherMask?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  className?: string;
  onError?: () => void;
}

export const DrinkPhoto: React.FC<DrinkPhotoProps> = ({
  theme,
  fallbackSrc,
  useFallback = false,
  alt,
  feathered = false,
  featherMask,
  loading = 'eager',
  decoding = 'async',
  fetchPriority,
  className = '',
  onError,
}) => {
  const src = useFallback && fallbackSrc ? fallbackSrc : theme.photoSrc;
  const resolvedAlt = alt ?? theme.alt;

  if (useFallback) {
    return (
      <img
        src={src}
        alt={resolvedAlt}
        draggable={false}
        referrerPolicy="no-referrer"
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        onError={onError}
        className={`w-full h-full object-contain drop-shadow-2xl select-none pointer-events-none ${className}`}
      />
    );
  }

  if (theme.isCutout) {
    const caustic = theme.causticColor ?? 'rgba(220, 140, 60, 0.55)';
    const scalePct = Math.round(theme.imgScale * 100);
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none ${className}`}
      >
        {/* Diagonal sunlight shadow & glowing colored caustic projected lower-right */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            left: '50%',
            top: '77%',
            width: '54%',
            height: '13%',
            transform: 'translate(2%, -18%) rotate(3deg)',
            borderRadius: '9999px',
            background: `radial-gradient(ellipse 68% 58% at 44% 52%, ${caustic} 0%, rgba(43, 13, 7, 0.28) 54%, rgba(43, 13, 7, 0.14) 76%, transparent 100%)`,
            filter: 'blur(4px)',
          }}
        />
        {/* Honed dark slate coaster with brushed brass rim */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            left: '50%',
            top: '77%',
            width: '48%',
            height: '10.5%',
            transform: 'translate(-50%, -22%)',
            borderRadius: '9999px',
            background:
              'linear-gradient(to bottom, #3b3e42 0%, #26292d 62%, #1d1f22 100%)',
            border: '2px solid rgba(196, 160, 92, 0.85)',
            boxShadow:
              '0 5px 0 0 #8d6e35, 0 8px 14px -2px rgba(43, 13, 7, 0.34), inset 0 1px 2px rgba(255,255,255,0.18)',
          }}
        />
        {/* Crisp glass cutout resting squarely on the coaster */}
        <img
          src={src}
          alt={resolvedAlt}
          draggable={false}
          referrerPolicy="no-referrer"
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          onError={onError}
          className="relative z-10 object-contain object-bottom drop-shadow-[0_10px_14px_rgba(43,13,7,0.18)]"
          style={{
            height: `${scalePct}%`,
            maxWidth: '72%',
            transform: 'translateY(-3%)',
            filter: theme.imgFilter,
          }}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={resolvedAlt}
      draggable={false}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={onError}
      className={`w-full h-full object-cover select-none pointer-events-none ${className}`}
      style={{
        objectPosition: theme.imgPosition,
        transform: `scale(${theme.imgScale})`,
        filter: theme.imgFilter,
        ...(feathered && featherMask
          ? {
              maskImage: featherMask,
              WebkitMaskImage: featherMask,
              maskComposite: 'intersect',
              WebkitMaskComposite: 'source-in',
            }
          : undefined),
      }}
    />
  );
};
