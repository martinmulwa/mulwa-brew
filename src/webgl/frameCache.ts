/**
 * Mulwa Brews — Progressive Video Frame Cache
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import {
  CLIP_FPS,
  CLIP_HEIGHT,
  CLIP_WIDTH,
  CROP_HEIGHT,
  CROP_Y_START,
  FRAME_COUNT,
  SHOW_FRAMES,
  WALK_VIDEO_URL,
} from '../lib/frames';

export interface FrameCache {
  readonly width: number;
  readonly height: number;
  readonly start: () => void;
  readonly getStoredCount: () => number;
  readonly getDecodedCount: () => number;
  readonly isReadyForWalk: () => boolean;
  readonly isFailed: () => boolean;
  readonly getNearestDecoded: (playIndex: number) => { index: number; bitmap: ImageBitmap } | null;
  readonly warmAhead: (playIndex: number) => void;
  readonly dispose: () => void;
}

const MAX_CONCURRENT_DECODES = 12;
const MIN_READY_FRAMES = 8;

/**
 * Dual-tier hardware-accelerated frame cache for silky 60fps bidirectional
 * scroll scrubbing:
 * - Captures cropped video frames directly via createImageBitmap (zero JPEG
 *   re-encode stalls on the hot path during initial playback).
 * - Scales textures to crisp, GPU-friendly dimensions (1280x440 desktop,
 *   960x330 mobile) so texSubImage2D uploads stay under ~1ms.
 * - Keeps a generous bitmap window + pinned evenly-spaced keyframes so rapid
 *   scrolling or reversing never thrashes or drops to blank frames.
 */
export function createFrameCache(): FrameCache {
  const isCompact =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || (navigator.hardwareConcurrency || 4) <= 4);

  const texWidth = isCompact ? 960 : 1280;
  const texHeight = isCompact ? 330 : 440;
  const maxResidentBitmaps = isCompact ? 76 : FRAME_COUNT; // Desktop keeps ALL 148 frames hot in GPU RAM!
  const lookahead = isCompact ? 28 : 48;

  const blobs: Array<Blob | null> = new Array(FRAME_COUNT).fill(null);
  const bitmaps: Array<ImageBitmap | null> = new Array(FRAME_COUNT).fill(null);
  const capturing = new Set<number>();
  const decoding = new Set<number>();
  const lastUsed = new Float64Array(FRAME_COUNT);

  // Map every clip frame index to the closest valid play index so float jitter
  // on mediaTime never silently skips a frame.
  const clipToPlayIndex = new Map<number, number>();
  SHOW_FRAMES.forEach((clipFrame, playIdx) => {
    clipToPlayIndex.set(clipFrame, playIdx);
  });

  // Keyframes stay pinned on compact devices so wild jumps always stay smooth.
  const isPinned = (idx: number) =>
    idx === 0 || idx === 116 || idx === FRAME_COUNT - 1 || (isCompact && idx % 6 === 0);

  let storedCount = 0;
  let decodedCount = 0;
  let activeDecodes = 0;
  let started = false;
  let disposed = false;
  let failed = false;
  let videoEl: HTMLVideoElement | null = null;
  let captureCanvas: HTMLCanvasElement | null = null;
  let captureCtx: CanvasRenderingContext2D | null = null;
  let rvfcId: number | null = null;
  let backfilling = false;
  let useCounter = 1;
  let currentFocus = 0;

  function markBitmap(playIdx: number, bmp: ImageBitmap) {
    if (disposed) {
      bmp.close();
      return;
    }
    if (!bitmaps[playIdx]) {
      decodedCount += 1;
    } else {
      bitmaps[playIdx]?.close();
    }
    bitmaps[playIdx] = bmp;
    lastUsed[playIdx] = useCounter++;
    if (!blobs[playIdx]) {
      storedCount += 1;
    }
    evictIfNeeded(currentFocus);
  }

  function evictIfNeeded(focus: number) {
    if (decodedCount <= maxResidentBitmaps) return;
    const candidates: Array<{ idx: number; dist: number; used: number }> = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      if (!bitmaps[i] || isPinned(i)) continue;
      const dist = Math.abs(i - focus);
      if (dist <= 10) continue;
      candidates.push({ idx: i, dist, used: lastUsed[i] });
    }
    candidates.sort((a, b) => b.dist - a.dist || a.used - b.used);
    let idxCursor = 0;
    while (decodedCount > maxResidentBitmaps && idxCursor < candidates.length) {
      const target = candidates[idxCursor++].idx;
      if (blobs[target] && bitmaps[target]) {
        bitmaps[target]?.close();
        bitmaps[target] = null;
        decodedCount = Math.max(0, decodedCount - 1);
      }
    }
  }

  function saveBlobBackup(playIdx: number, bmp: ImageBitmap) {
    if (disposed || blobs[playIdx] || !isCompact || !captureCanvas || !captureCtx) return;
    try {
      captureCtx.drawImage(bmp, 0, 0, texWidth, texHeight);
      captureCanvas.toBlob(
        (blob) => {
          if (disposed || !blob || blobs[playIdx]) return;
          blobs[playIdx] = blob;
        },
        'image/jpeg',
        0.82
      );
    } catch {
      // Bitmap stays resident if blob backup fails.
    }
  }

  function captureFrameDirect(playIdx: number, source: HTMLVideoElement): Promise<void> {
    if (disposed || bitmaps[playIdx] || capturing.has(playIdx)) {
      return Promise.resolve();
    }
    capturing.add(playIdx);

    const vw = source.videoWidth || CLIP_WIDTH;
    const vh = source.videoHeight || CLIP_HEIGHT;
    const sy = (CROP_Y_START / CLIP_HEIGHT) * vh;
    const sh = (CROP_HEIGHT / CLIP_HEIGHT) * vh;

    const handleBitmap = (bmp: ImageBitmap) => {
      markBitmap(playIdx, bmp);
      // Only create compact JPEG backups on memory-constrained mobile devices so desktop never stalls encoding.
      if (isCompact && !isPinned(playIdx)) {
        saveBlobBackup(playIdx, bmp);
      }
    };

    const canCropCreateBitmap = typeof createImageBitmap === 'function';
    if (canCropCreateBitmap) {
      return createImageBitmap(source, 0, sy, vw, sh, {
        resizeWidth: texWidth,
        resizeHeight: texHeight,
        resizeQuality: 'medium',
      })
        .then(handleBitmap)
        .catch(() => {
          // Fallback through 2D canvas crop for older Safari/WebKit implementations.
          if (disposed || !captureCanvas || !captureCtx) return;
          captureCtx.drawImage(source, 0, sy, vw, sh, 0, 0, texWidth, texHeight);
          return createImageBitmap(captureCanvas).then(handleBitmap).catch(() => {});
        })
        .finally(() => {
          capturing.delete(playIdx);
        });
    }

    capturing.delete(playIdx);
    return Promise.resolve();
  }

  function scheduleDecodeFromBlob(playIdx: number) {
    if (
      disposed ||
      playIdx < 0 ||
      playIdx >= FRAME_COUNT ||
      bitmaps[playIdx] ||
      decoding.has(playIdx) ||
      !blobs[playIdx] ||
      activeDecodes >= MAX_CONCURRENT_DECODES
    ) {
      return;
    }

    const blob = blobs[playIdx];
    if (!blob) return;

    decoding.add(playIdx);
    activeDecodes += 1;
    createImageBitmap(blob)
      .then((bmp) => {
        markBitmap(playIdx, bmp);
      })
      .catch(() => {
        // Hold adjacent frame gracefully if a single decode fails.
      })
      .finally(() => {
        decoding.delete(playIdx);
        activeDecodes = Math.max(0, activeDecodes - 1);
      });
  }

  function warmAhead(playIndex: number) {
    currentFocus = playIndex;
    if (!isCompact && decodedCount >= FRAME_COUNT) return;
    if (blobs[playIndex] && !bitmaps[playIndex]) {
      scheduleDecodeFromBlob(playIndex);
    }
    for (let dist = 1; dist <= lookahead; dist++) {
      const fwd = playIndex + dist;
      if (fwd < FRAME_COUNT && blobs[fwd] && !bitmaps[fwd]) {
        scheduleDecodeFromBlob(fwd);
      }
      const back = playIndex - dist;
      if (back >= 0 && blobs[back] && !bitmaps[back]) {
        scheduleDecodeFromBlob(back);
      }
      if (activeDecodes >= MAX_CONCURRENT_DECODES) break;
    }
  }

  function findClosestPlayIndex(clipFrame: number): number {
    const exact = clipToPlayIndex.get(clipFrame);
    if (exact !== undefined) return exact;
    // Map repeated/skipped frames (24, 49, 74, 99, 124, 149) smoothly to the preceding valid play frame.
    const prev = clipToPlayIndex.get(clipFrame - 1);
    if (prev !== undefined) return prev;
    let best = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < FRAME_COUNT; i++) {
      const d = Math.abs(SHOW_FRAMES[i] - clipFrame);
      if (d < bestDiff) {
        bestDiff = d;
        best = i;
      }
    }
    return best;
  }

  async function backfillMissingFrames(video: HTMLVideoElement) {
    if (backfilling || disposed) return;
    backfilling = true;
    try {
      for (let i = 0; i < FRAME_COUNT; i++) {
        if (disposed) break;
        if (bitmaps[i] || blobs[i]) continue;
        const targetTime = (SHOW_FRAMES[i] + 0.08) / CLIP_FPS;
        await new Promise<void>((resolve) => {
          const timeout = window.setTimeout(resolve, 450);
          const onSeeked = () => {
            window.clearTimeout(timeout);
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked);
          try {
            video.currentTime = targetTime;
          } catch {
            window.clearTimeout(timeout);
            video.removeEventListener('seeked', onSeeked);
            resolve();
          }
        });
        await captureFrameDirect(i, video);
      }
    } finally {
      backfilling = false;
      // Release hidden video element once every frame is cached to free decoder memory.
      if (!disposed && decodedCount + blobs.filter(Boolean).length >= FRAME_COUNT && videoEl) {
        cleanupVideoElement();
      }
    }
  }

  function cleanupVideoElement() {
    if (!videoEl) return;
    if (
      rvfcId !== null &&
      typeof (videoEl as HTMLVideoElement & { cancelVideoFrameCallback?: (id: number) => void })
        .cancelVideoFrameCallback === 'function'
    ) {
      (
        videoEl as HTMLVideoElement & { cancelVideoFrameCallback: (id: number) => void }
      ).cancelVideoFrameCallback(rvfcId);
      rvfcId = null;
    }
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();
    videoEl.remove();
    videoEl = null;
  }

  function start() {
    if (started || disposed) return;
    started = true;

    captureCanvas = document.createElement('canvas');
    captureCanvas.width = texWidth;
    captureCanvas.height = texHeight;
    captureCtx = captureCanvas.getContext('2d', { willReadFrequently: false });

    const video = document.createElement('video');
    videoEl = video;
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.defaultPlaybackRate = 1.0;
    video.playbackRate = 1.0;
    video.src = WALK_VIDEO_URL;
    video.style.position = 'fixed';
    video.style.width = '1px';
    video.style.height = '1px';
    video.style.opacity = '0';
    video.style.pointerEvents = 'none';
    video.style.left = '-9999px';
    document.body.appendChild(video);

    const onError = () => {
      failed = true;
    };
    video.addEventListener('error', onError);

    const hasRvfc =
      typeof (video as HTMLVideoElement & { requestVideoFrameCallback?: unknown })
        .requestVideoFrameCallback === 'function';

    const rvfcVideo = video as HTMLVideoElement & {
      requestVideoFrameCallback: (
        cb: (now: number, metadata: { mediaTime: number }) => void
      ) => number;
      cancelVideoFrameCallback: (id: number) => void;
    };

    const onFrame = (_now: number, meta: { mediaTime: number }) => {
      if (disposed) return;
      const clipFrame = Math.round(meta.mediaTime * CLIP_FPS);
      const playIdx = findClosestPlayIndex(clipFrame);
      if (!bitmaps[playIdx] && !blobs[playIdx]) {
        void captureFrameDirect(playIdx, video);
      }
      if (decodedCount < FRAME_COUNT && !video.ended) {
        rvfcId = rvfcVideo.requestVideoFrameCallback(onFrame);
      }
    };

    const onEnded = () => {
      if (disposed) return;
      if (decodedCount < FRAME_COUNT) {
        void backfillMissingFrames(video);
      } else {
        cleanupVideoElement();
      }
    };
    video.addEventListener('ended', onEnded);

    // Grab frame 0 immediately once data arrives so the walk transition unlocks fast.
    video.addEventListener(
      'loadeddata',
      () => {
        if (!disposed && !bitmaps[0]) {
          void captureFrameDirect(0, video);
        }
      },
      { once: true }
    );

    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (disposed) return;
          if (hasRvfc) {
            rvfcId = rvfcVideo.requestVideoFrameCallback(onFrame);
          } else {
            void backfillMissingFrames(video);
          }
        })
        .catch(() => {
          // If autoplay is blocked on strict mobile savers, still allow manual seek-backfill!
          if (!disposed) {
            void backfillMissingFrames(video);
          }
        });
    }
  }

  return {
    width: texWidth,
    height: texHeight,
    start,
    getStoredCount: () => storedCount,
    getDecodedCount: () => decodedCount,
    isReadyForWalk: () => !failed && decodedCount >= MIN_READY_FRAMES && Boolean(bitmaps[0]),
    isFailed: () => failed,
    getNearestDecoded: (playIndex: number) => {
      const target = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(playIndex)));
      const exact = bitmaps[target];
      if (exact) {
        lastUsed[target] = useCounter++;
        return { index: target, bitmap: exact };
      }
      for (let d = 1; d < FRAME_COUNT; d++) {
        const back = target - d;
        if (back >= 0 && bitmaps[back]) {
          lastUsed[back] = useCounter++;
          return { index: back, bitmap: bitmaps[back]! };
        }
        const fwd = target + d;
        if (fwd < FRAME_COUNT && bitmaps[fwd]) {
          lastUsed[fwd] = useCounter++;
          return { index: fwd, bitmap: bitmaps[fwd]! };
        }
      }
      return null;
    },
    warmAhead: (playIndex: number) => {
      warmAhead(Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(playIndex))));
    },
    dispose: () => {
      disposed = true;
      cleanupVideoElement();
      for (let i = 0; i < bitmaps.length; i++) {
        bitmaps[i]?.close();
        bitmaps[i] = null;
        blobs[i] = null;
      }
      captureCanvas = null;
      captureCtx = null;
    },
  };
}
