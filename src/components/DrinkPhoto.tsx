/**
 * Mulwa Brews — Unified Studio Drink Media Renderer
 * Renders shadowless, reflectionless medium-format cocktail photography
 * blended seamlessly into the page backdrop.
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
        className={`w-full h-full object-contain select-none pointer-events-none ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={resolvedAlt}
      width={720}
      height={964}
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
        opacity: 0.9,
        filter: theme.imgFilter === 'none' ? undefined : theme.imgFilter,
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
