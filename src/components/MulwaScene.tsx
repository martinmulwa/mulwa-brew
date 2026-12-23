/**
 * Mulwa Brews — Interactive WebGL Chameleon & Crystal Cocktail Stage
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  BODY_MASK_URL,
  FIRST_FRAME_LOCAL_URL,
  FIRST_FRAME_REMOTE_URL,
  FRAME_COUNT,
  REST_X,
} from '../lib/frames';
import {
  clamp,
  clipToScreenX,
  computeBackdropMixFromTouch,
  computeScrollSegment,
  getInterpolatedFrameMetrics,
  getViewLeftForFrame,
  mixRgb,
  smoothstep,
  type SceneLayout,
} from '../lib/math';
import { ALL_DRINKS, TEAS, type RGB, type TeaDefinition } from '../lib/teas';
import { createFrameCache } from '../webgl/frameCache';
import { createSceneProgram } from '../webgl/shaders';

export interface CardSwapPayload {
  oldTeaIndex: number;
  newTeaIndex: number;
  elapsedSecondsSince100: number | null;
}

interface MulwaSceneProps {
  layout: SceneLayout;
  reducedMotion: boolean;
  initialTeaIndex?: number;
  scrollProgressRef: React.MutableRefObject<number>;
  onBackdropDirect: (rgb: RGB) => void;
  onActiveTeaChange: (teaIndex: number) => void;
  onCardSwapDirect: (state: CardSwapPayload) => void;
}

const FALLBACK_WAIT_MS = 9500;

function createSolidTexture(gl: WebGLRenderingContext, r: number, g: number, b: number, a: number) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([r, g, b, a])
  );
  return tex;
}

function configureTextureOnce(gl: WebGLRenderingContext, tex: WebGLTexture) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
}

/**
 * Places a transparent studio cocktail glass cutout seamlessly onto the exact
 * floor plane (groundY) with both a grounded base shadow and a subtle left-wall
 * contact shadow where the chameleon's nose and paw press against the glass.
 */
function positionGlassNode(
  wrap: HTMLDivElement | null,
  img: HTMLImageElement | null,
  shadow: HTMLDivElement | null,
  contactShadow: HTMLDivElement | null,
  tea: TeaDefinition,
  layout: SceneLayout,
  glassCenterClipX: number,
  viewLeft: number,
  opacity: number,
  contactStrength: number
) {
  if (!wrap || !img || !shadow || !contactShadow) return;
  if (opacity <= 0.004) {
    wrap.style.opacity = '0';
    return;
  }

  const glassH = tea.glass.clipHeight * layout.scale;
  const glassW = glassH * tea.glass.aspect;
  const screenX = clipToScreenX(layout, glassCenterClipX + tea.glass.offsetX, viewLeft);
  const footY = layout.groundY + 1.5 * layout.scale;
  const topY = footY - glassH;

  wrap.style.opacity = clamp(opacity, 0, 1).toFixed(3);
  wrap.style.width = `${glassW.toFixed(1)}px`;
  wrap.style.height = `${glassH.toFixed(1)}px`;
  wrap.style.transform = `translate3d(${(screenX - glassW / 2).toFixed(2)}px, ${topY.toFixed(2)}px, 0)`;

  if (img.getAttribute('data-src') !== tea.glass.src) {
    img.src = tea.glass.src;
    img.setAttribute('data-src', tea.glass.src);
    img.alt = '';
  }

  const shadowW = glassW * tea.glass.shadowScale;
  const shadowH = Math.max(8, 22 * layout.scale);
  shadow.style.width = `${shadowW.toFixed(1)}px`;
  shadow.style.height = `${shadowH.toFixed(1)}px`;
  shadow.style.left = `${((glassW - shadowW) / 2).toFixed(1)}px`;
  shadow.style.bottom = `${(-shadowH * 0.42).toFixed(1)}px`;

  // Subtle vertical contact shadow ONLY on the wide straight-walled rocks glass.
  const hasVerticalWall = tea.id === 'ginger';
  const cw = Math.max(10, glassW * 0.12);
  const ch = glassH * 0.34;
  contactShadow.style.width = `${cw.toFixed(1)}px`;
  contactShadow.style.height = `${ch.toFixed(1)}px`;
  contactShadow.style.left = `${(glassW * 0.02 - cw * 0.2).toFixed(1)}px`;
  contactShadow.style.top = `${(glassH * 0.24).toFixed(1)}px`;
  contactShadow.style.opacity = hasVerticalWall
    ? (clamp(contactStrength, 0, 1) * 0.42).toFixed(3)
    : '0';
}

export const MulwaScene: React.FC<MulwaSceneProps> = ({
  layout,
  reducedMotion,
  initialTeaIndex = 0,
  scrollProgressRef,
  onBackdropDirect,
  onActiveTeaChange,
  onCardSwapDirect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leavingWrapRef = useRef<HTMLDivElement | null>(null);
  const leavingImgRef = useRef<HTMLImageElement | null>(null);
  const leavingShadowRef = useRef<HTMLDivElement | null>(null);
  const leavingContactRef = useRef<HTMLDivElement | null>(null);
  const arrivingWrapRef = useRef<HTMLDivElement | null>(null);
  const arrivingImgRef = useRef<HTMLImageElement | null>(null);
  const arrivingShadowRef = useRef<HTMLDivElement | null>(null);
  const arrivingContactRef = useRef<HTMLDivElement | null>(null);

  const [webglFailed, setWebglFailed] = useState(false);
  const [accessibleTeaIndex, setAccessibleTeaIndex] = useState(initialTeaIndex);

  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const callbacksRef = useRef({
    onBackdropDirect,
    onActiveTeaChange,
    onCardSwapDirect,
  });
  callbacksRef.current = {
    onBackdropDirect,
    onActiveTeaChange,
    onCardSwapDirect,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setWebglFailed(true);
      return;
    }

    let program: WebGLProgram;
    try {
      program = createSceneProgram(gl);
    } catch {
      setWebglFailed(true);
      return;
    }

    gl.useProgram(program);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const locs = {
      uClipTex: gl.getUniformLocation(program, 'uClipTex'),
      uStillTex: gl.getUniformLocation(program, 'uStillTex'),
      uMaskTex: gl.getUniformLocation(program, 'uMaskTex'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uViewLeft: gl.getUniformLocation(program, 'uViewLeft'),
      uScale: gl.getUniformLocation(program, 'uScale'),
      uGroundY: gl.getUniformLocation(program, 'uGroundY'),
      uStillHeight: gl.getUniformLocation(program, 'uStillHeight'),
      uFrameIndex: gl.getUniformLocation(program, 'uFrameIndex'),
      uLeavingX: gl.getUniformLocation(program, 'uLeavingX'),
      uArrivingFilmedX: gl.getUniformLocation(program, 'uArrivingFilmedX'),
      uArrivingShownX: gl.getUniformLocation(program, 'uArrivingShownX'),
      uChamLeftX: gl.getUniformLocation(program, 'uChamLeftX'),
      uChamRightX: gl.getUniformLocation(program, 'uChamRightX'),
      uIsStillOnly: gl.getUniformLocation(program, 'uIsStillOnly'),
      uOldTint: gl.getUniformLocation(program, 'uOldTint'),
      uNewTint: gl.getUniformLocation(program, 'uNewTint'),
      uColorProgress: gl.getUniformLocation(program, 'uColorProgress'),
    };

    const clipTex = createSolidTexture(gl, 0, 200, 0, 255);
    const stillTex = createSolidTexture(gl, 0, 0, 0, 0);
    const maskTex = createSolidTexture(gl, 255, 255, 255, 255);
    let clipTexAllocated = false;

    if (clipTex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, clipTex);
      gl.uniform1i(locs.uClipTex, 0);
    }
    if (stillTex) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, stillTex);
      gl.uniform1i(locs.uStillTex, 1);
    }
    if (maskTex) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.uniform1i(locs.uMaskTex, 2);
    }

    // Preload the 4 hero glasses immediately for instant swaps.
    for (const tea of TEAS) {
      const pre = new Image();
      pre.src = tea.glass.src;
    }

    // Warm the remaining 5 catalog drinks gently during idle time.
    const idleTimer = window.setTimeout(() => {
      for (const drink of ALL_DRINKS.slice(TEAS.length)) {
        const pre = new Image();
        pre.src = drink.glass.src;
      }
    }, 1200);

    let stillReady = false;
    let stillHeightClip = 1080;
    let maskReadyVersion = 0;
    let disposed = false;

    const uploadStill = (img: HTMLImageElement) => {
      if (disposed || !stillTex) return;
      gl.activeTexture(gl.TEXTURE1);
      configureTextureOnce(gl, stillTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      stillHeightClip = img.naturalWidth > 0 ? (img.naturalHeight / img.naturalWidth) * 1920 : 1080;
      stillReady = true;
      forceRedraw = true;
    };

    const stillImg = new Image();
    stillImg.crossOrigin = 'anonymous';
    stillImg.onload = () => uploadStill(stillImg);
    stillImg.onerror = () => {
      const remoteImg = new Image();
      remoteImg.crossOrigin = 'anonymous';
      remoteImg.onload = () => uploadStill(remoteImg);
      remoteImg.src = FIRST_FRAME_REMOTE_URL;
    };
    stillImg.src = FIRST_FRAME_LOCAL_URL;

    const maskImg = new Image();
    maskImg.onload = () => {
      if (disposed || !maskTex) return;
      gl.activeTexture(gl.TEXTURE2);
      configureTextureOnce(gl, maskTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskImg);
      maskReadyVersion += 1;
      forceRedraw = true;
    };
    maskImg.src = BODY_MASK_URL;

    const frameCache = reducedMotionRef.current ? null : createFrameCache();
    frameCache?.start();

    const mountTime = performance.now();
    let prevTime = mountTime;
    let rafId = 0;
    let smoothedScroll = clamp(scrollProgressRef.current, 0, TEAS.length - 1);
    let lastClipFrameUploaded = -1;
    let fallbackMode = false;
    let forceRedraw = true;
    let lastDrawSignature = '';
    let lastBackdropKey = '';
    let lastSwapKey = '';
    let lastTeaReported = -1;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;

      const curLayout = layoutRef.current;
      const dprCap = curLayout.isUpright ? 1.5 : 1.75;
      const dpr = Math.min(dprCap, window.devicePixelRatio || 1);
      const targetW = Math.round(curLayout.width * dpr);
      const targetH = Math.round(curLayout.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        forceRedraw = true;
      }

      if (!stillReady) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // Critically-damped scroll inertia for silky wheel, touch swipe, and arrow-key transitions.
      const targetScroll = clamp(scrollProgressRef.current, 0, TEAS.length - 1);
      if (reducedMotionRef.current) {
        smoothedScroll = targetScroll;
      } else {
        const lerpAlpha = 1 - Math.exp(-9.5 * dt);
        smoothedScroll += (targetScroll - smoothedScroll) * lerpAlpha;
        if (Math.abs(targetScroll - smoothedScroll) < 0.0002) {
          smoothedScroll = targetScroll;
        }
      }

      const seg = computeScrollSegment(smoothedScroll, TEAS.length);
      const oldTea = TEAS[seg.oldTeaIndex];
      const newTea = TEAS[seg.newTeaIndex];

      const videoReady = frameCache ? frameCache.isReadyForWalk() : false;
      const videoFailed = frameCache ? frameCache.isFailed() : false;
      if (!reducedMotionRef.current && !fallbackMode && !videoReady) {
        if (
          videoFailed ||
          (now - mountTime > FALLBACK_WAIT_MS && (frameCache?.getDecodedCount() ?? 0) === 0)
        ) {
          fallbackMode = true;
        }
      }
      if (videoReady && fallbackMode) {
        fallbackMode = false;
        forceRedraw = true;
      }

      let isStillOnly = 1;
      let shaderFrameIndex = 0;
      let colorProgress = seg.colorProgress;
      let viewLeft = curLayout.restViewLeft;
      let leavingClipX = REST_X;
      let leavingGlassX = REST_X;
      let arrivingClipX = 3600;
      let arrivingFilmedX = 3600;
      let chamLeftX = 76;
      let chamRightX = 1264;
      let leavingTea = oldTea;
      let leavingOpacity = 1;
      let arrivingOpacity = 0;
      let leavingContact = 1;
      let arrivingContact = 0;

      const atRestPose =
        reducedMotionRef.current ||
        seg.oldTeaIndex === seg.newTeaIndex ||
        seg.frameIndex < 0.4;

      if (!atRestPose && videoReady && frameCache) {
        // Remap frames 1..116 onto the unobstructed full-body walk stride (74..116),
        // keeping touch-gated colour shift locked strictly to contact (116..147).
        const UNOBSTRUCTED_START = 74;
        const effectiveFrame =
          seg.frameIndex < 116
            ? UNOBSTRUCTED_START + (seg.frameIndex / 116) * (116 - UNOBSTRUCTED_START)
            : seg.frameIndex;

        const desiredFrame = clamp(Math.round(effectiveFrame), 0, FRAME_COUNT - 1);
        frameCache.warmAhead(desiredFrame);

        const match = frameCache.getNearestDecoded(desiredFrame);
        if (match && clipTex) {
          if (lastClipFrameUploaded !== match.index) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, clipTex);
            if (!clipTexAllocated) {
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, match.bitmap);
              clipTexAllocated = true;
            } else {
              gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, match.bitmap);
            }
            lastClipFrameUploaded = match.index;
            forceRedraw = true;
          }
          isStillOnly = 0;
          shaderFrameIndex = match.index;
        }

        const gap = Math.abs(effectiveFrame - shaderFrameIndex);
        const continuousFrame = gap <= 2 ? effectiveFrame : shaderFrameIndex;
        const metrics = getInterpolatedFrameMetrics(continuousFrame);
        viewLeft = getViewLeftForFrame(curLayout, continuousFrame);
        leavingClipX = metrics.leavingX;
        leavingGlassX = REST_X - seg.localProgress * 2200;
        arrivingFilmedX = metrics.arrivingFilmedX;
        arrivingClipX = metrics.arrivingShownX;
        chamLeftX = metrics.chameleonLeftX;
        chamRightX = metrics.chameleonRightX;

        colorProgress =
          shaderFrameIndex < 116
            ? 0
            : clamp((continuousFrame - 116) / (FRAME_COUNT - 1 - 116), 0, 1);

        leavingOpacity = 1 - smoothstep(0.0, 0.14, seg.localProgress);
        arrivingOpacity = isStillOnly < 0.5 ? 1 : 0;
        leavingContact = 1 - smoothstep(0.0, 0.08, seg.localProgress);
        arrivingContact = smoothstep(0.76, 0.96, seg.localProgress);
      } else {
        isStillOnly = 1;
        shaderFrameIndex = 0;
        lastClipFrameUploaded = -1;

        if (seg.oldTeaIndex !== seg.newTeaIndex && fallbackMode && !reducedMotionRef.current) {
          colorProgress = seg.colorProgress;
          leavingOpacity = 1 - smoothstep(0.05, 0.55, colorProgress);
          arrivingOpacity = smoothstep(0.18, 0.72, colorProgress);
          arrivingClipX = REST_X;
          leavingContact = leavingOpacity;
          arrivingContact = arrivingOpacity;
        } else {
          colorProgress = 0;
          leavingTea = reducedMotionRef.current ? TEAS[Math.round(targetScroll)] : oldTea;
          leavingOpacity = 1;
          arrivingOpacity = 0;
          leavingContact = 1;
          arrivingContact = 0;
        }
      }

      const effectiveOldTea = reducedMotionRef.current ? TEAS[Math.round(targetScroll)] : oldTea;
      const backdropMix = computeBackdropMixFromTouch(colorProgress);
      const backdropRgb = mixRgb(effectiveOldTea.backdrop, newTea.backdrop, backdropMix);
      const backdropKey = `${backdropRgb[0]},${backdropRgb[1]},${backdropRgb[2]}`;
      if (backdropKey !== lastBackdropKey) {
        lastBackdropKey = backdropKey;
        callbacksRef.current.onBackdropDirect(backdropRgb);
      }

      const settledIdx = reducedMotionRef.current
        ? Math.round(targetScroll)
        : colorProgress >= 0.5
          ? seg.newTeaIndex
          : seg.oldTeaIndex;
      if (settledIdx !== lastTeaReported) {
        lastTeaReported = settledIdx;
        setAccessibleTeaIndex(settledIdx);
        callbacksRef.current.onActiveTeaChange(settledIdx);
      }

      const cardElapsed = colorProgress <= 0.001 ? null : colorProgress * 0.85;
      const swapOldIdx = reducedMotionRef.current ? Math.round(targetScroll) : seg.oldTeaIndex;
      const swapNewIdx = reducedMotionRef.current ? Math.round(targetScroll) : seg.newTeaIndex;
      const swapKey = `${swapOldIdx}:${swapNewIdx}:${
        cardElapsed === null ? 'null' : cardElapsed.toFixed(3)
      }`;
      if (swapKey !== lastSwapKey) {
        lastSwapKey = swapKey;
        callbacksRef.current.onCardSwapDirect({
          oldTeaIndex: swapOldIdx,
          newTeaIndex: swapNewIdx,
          elapsedSecondsSince100: cardElapsed,
        });
      }

      const drawSig = `${targetW}x${targetH}|${isStillOnly}|${shaderFrameIndex}|${viewLeft.toFixed(
        2
      )}|${leavingClipX.toFixed(2)}|${leavingGlassX.toFixed(2)}|${arrivingClipX.toFixed(2)}|${colorProgress.toFixed(
        4
      )}|${swapOldIdx}|${swapNewIdx}|${leavingTea.id}|${newTea.id}|${leavingOpacity.toFixed(
        3
      )}|${arrivingOpacity.toFixed(3)}|${maskReadyVersion}`;

      if (forceRedraw || drawSig !== lastDrawSignature) {
        lastDrawSignature = drawSig;
        forceRedraw = false;

        gl.viewport(0, 0, targetW, targetH);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform2f(locs.uResolution, curLayout.width, curLayout.height);
        gl.uniform1f(locs.uViewLeft, viewLeft);
        gl.uniform1f(locs.uScale, curLayout.scale);
        gl.uniform1f(locs.uGroundY, curLayout.groundY);
        gl.uniform1f(locs.uStillHeight, stillHeightClip);
        gl.uniform1f(locs.uFrameIndex, shaderFrameIndex);
        gl.uniform1f(locs.uLeavingX, leavingClipX);
        gl.uniform1f(locs.uArrivingFilmedX, arrivingFilmedX);
        gl.uniform1f(locs.uArrivingShownX, arrivingClipX);
        gl.uniform1f(locs.uChamLeftX, chamLeftX);
        gl.uniform1f(locs.uChamRightX, chamRightX);
        gl.uniform1f(locs.uIsStillOnly, isStillOnly);
        gl.uniform3f(
          locs.uOldTint,
          effectiveOldTea.tint.hue,
          effectiveOldTea.tint.sat,
          effectiveOldTea.tint.bright
        );
        gl.uniform3f(locs.uNewTint, newTea.tint.hue, newTea.tint.sat, newTea.tint.bright);
        gl.uniform1f(locs.uColorProgress, colorProgress);

        gl.drawArrays(gl.TRIANGLES, 0, 6);

        positionGlassNode(
          leavingWrapRef.current,
          leavingImgRef.current,
          leavingShadowRef.current,
          leavingContactRef.current,
          leavingTea,
          curLayout,
          leavingGlassX,
          viewLeft,
          leavingOpacity,
          leavingContact
        );
        positionGlassNode(
          arrivingWrapRef.current,
          arrivingImgRef.current,
          arrivingShadowRef.current,
          arrivingContactRef.current,
          newTea,
          curLayout,
          arrivingClipX,
          viewLeft,
          arrivingOpacity,
          arrivingContact
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.clearTimeout(idleTimer);
      window.cancelAnimationFrame(rafId);
      frameCache?.dispose();
      if (posBuffer) gl.deleteBuffer(posBuffer);
      if (clipTex) gl.deleteTexture(clipTex);
      if (stillTex) gl.deleteTexture(stillTex);
      if (maskTex) gl.deleteTexture(maskTex);
      gl.deleteProgram(program);
    };
  }, [scrollProgressRef]);

  const currentTea = TEAS[accessibleTeaIndex] ?? TEAS[0];
  const ariaLabel = `A chameleon touching a ${currentTea.glassType.toLowerCase()} of ${currentTea.name} at Mulwa Brews, Kilimani. Scroll or use arrow keys to walk to the next cocktail.`;

  const glassShadowStyle: React.CSSProperties = {
    position: 'absolute',
    borderRadius: '9999px',
    background:
      'radial-gradient(ellipse at center, rgba(46, 14, 8, 0.30) 0%, rgba(46, 14, 8, 0.14) 44%, rgba(46, 14, 8, 0) 74%)',
    pointerEvents: 'none',
  };

  const contactShadowStyle: React.CSSProperties = {
    position: 'absolute',
    borderRadius: '9999px',
    background:
      'radial-gradient(ellipse at 35% 50%, rgba(36, 12, 6, 0.38) 0%, rgba(36, 12, 6, 0.12) 48%, rgba(36, 12, 6, 0) 76%)',
    pointerEvents: 'none',
    filter: 'blur(3px)',
    transition: 'opacity 140ms linear',
  };

  return (
    <div
      className="fixed inset-0 z-10 overflow-hidden pointer-events-none bb-anim-scene"
      data-testid="mulwa-scene"
      data-active-drink={currentTea.id}
    >
      {/* Distinct transparent crystal cocktail glasses (behind chameleon paw for crisp contact) */}
      <div
        ref={leavingWrapRef}
        aria-hidden="true"
        className="fixed left-0 top-0 pointer-events-none"
        style={{ opacity: 0, zIndex: 1, willChange: 'transform, opacity' }}
      >
        <div ref={leavingShadowRef} style={glassShadowStyle} />
        <img
          ref={leavingImgRef}
          src={TEAS[initialTeaIndex]?.glass.src ?? TEAS[0].glass.src}
          data-src={TEAS[initialTeaIndex]?.glass.src ?? TEAS[0].glass.src}
          alt=""
          decoding="sync"
          fetchPriority="high"
          className="relative block w-full h-full object-contain select-none"
          draggable={false}
        />
        <div ref={leavingContactRef} style={contactShadowStyle} />
      </div>

      <div
        ref={arrivingWrapRef}
        aria-hidden="true"
        className="fixed left-0 top-0 pointer-events-none"
        style={{ opacity: 0, zIndex: 1, willChange: 'transform, opacity' }}
      >
        <div ref={arrivingShadowRef} style={glassShadowStyle} />
        <img
          ref={arrivingImgRef}
          src={TEAS[1].glass.src}
          data-src={TEAS[1].glass.src}
          alt=""
          decoding="sync"
          fetchPriority="high"
          className="relative block w-full h-full object-contain select-none"
          draggable={false}
        />
        <div ref={arrivingContactRef} style={contactShadowStyle} />
      </div>

      {/* Photoreal chameleon + grounded floor shadow WebGL canvas sitting cleanly in front */}
      {!webglFailed ? (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={ariaLabel}
          className="relative block w-full h-full"
          style={{ zIndex: 2 }}
        />
      ) : (
        <img
          src={FIRST_FRAME_LOCAL_URL}
          alt={ariaLabel}
          className="relative w-full h-full object-cover object-center"
          style={{ zIndex: 2 }}
        />
      )}
    </div>
  );
};
