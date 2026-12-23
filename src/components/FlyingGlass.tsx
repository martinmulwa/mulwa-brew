/**
 * Mulwa Brews — Parabolic Order Flight Animation
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useEffect, useRef } from 'react';
import { computeFlightStep, type Point2D } from '../lib/math';
import type { TeaDefinition } from '../lib/teas';
import { BasketFrontIcon } from './Icons';

export interface ActiveFlight {
  readonly id: number;
  readonly tea: TeaDefinition;
  readonly startRect: DOMRect;
  readonly targetRect: DOMRect;
}

interface FlyingGlassProps {
  flights: readonly ActiveFlight[];
  onLand: (flightId: number, tea: TeaDefinition) => void;
}

const FLIGHT_DURATION_MS = 1050;

const SingleFlight: React.FC<{
  flight: ActiveFlight;
  onLand: (flightId: number, tea: TeaDefinition) => void;
}> = ({ flight, onLand }) => {
  const glassRef = useRef<HTMLDivElement | null>(null);
  const landedRef = useRef(false);

  useEffect(() => {
    const startA: Point2D = {
      x: flight.startRect.left + flight.startRect.width / 2,
      y: flight.startRect.top + flight.startRect.height / 2,
    };
    const targetB: Point2D = {
      x: flight.targetRect.left + flight.targetRect.width / 2,
      y: flight.targetRect.top + flight.targetRect.height / 2,
    };

    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const rawP = Math.min(1, Math.max(0, (now - startTime) / FLIGHT_DURATION_MS));
      const frame = computeFlightStep(
        rawP,
        startA,
        targetB,
        flight.startRect.height,
        flight.targetRect.height
      );

      const el = glassRef.current;
      if (el) {
        el.style.transform = `translate3d(${frame.x.toFixed(1)}px, ${frame.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${frame.rotateDeg.toFixed(2)}deg) scale(${frame.scale.toFixed(4)})`;
        el.style.opacity = frame.opacity.toFixed(3);
      }

      if (rawP < 1) {
        rafId = window.requestAnimationFrame(step);
      } else if (!landedRef.current) {
        landedRef.current = true;
        onLand(flight.id, flight.tea);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [flight, onLand]);

  return (
    <>
      <div
        ref={glassRef}
        aria-hidden="true"
        className="fixed left-0 top-0 pointer-events-none z-40 flex items-center justify-center"
        style={{
          width: `${flight.startRect.width}px`,
          height: `${flight.startRect.height}px`,
          willChange: 'transform, opacity',
        }}
      >
        <img
          src={flight.tea.glass.src}
          alt=""
          className="w-full h-full object-contain drop-shadow-[0_14px_26px_rgba(50,16,10,0.22)]"
        />
      </div>

      <div
        aria-hidden="true"
        className="fixed pointer-events-none z-50"
        style={{
          left: `${flight.targetRect.left}px`,
          top: `${flight.targetRect.top}px`,
          width: `${flight.targetRect.width}px`,
          height: `${flight.targetRect.height}px`,
        }}
      >
        <BasketFrontIcon className="w-full h-full" />
      </div>
    </>
  );
};

export const FlyingGlass: React.FC<FlyingGlassProps> = ({ flights, onLand }) => {
  if (flights.length === 0) return null;
  return (
    <>
      {flights.map((flight) => (
        <SingleFlight key={flight.id} flight={flight} onLand={onLand} />
      ))}
    </>
  );
};
