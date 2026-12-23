import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ARRIVING_FILMED_X,
  CHAMELEON_LEFT_X,
  CHAMELEON_RIGHT_X,
  FRAME_COUNT,
  LEAVING_X,
  REST_X,
  SHOW_FRAMES,
} from './frames.ts';
import {
  computeBackdropMix,
  computeCardSwap,
  computeFlightStep,
  computeLayout,
  computeScrollSegment,
  computeSkinMix,
  computeSkinMixFromTouch,
  filmedToShownX,
  formatPrice,
  getInterpolatedFrameMetrics,
  recolorPixel,
  TOUCH_CONTACT_FRAME,
  TOUCH_SCROLL_RATIO,
} from './math.ts';
import { TEAS } from './teas.ts';

describe('Appendix A frame arrays', () => {
  it('all arrays match FRAME_COUNT = 148', () => {
    assert.equal(SHOW_FRAMES.length, FRAME_COUNT);
    assert.equal(LEAVING_X.length, FRAME_COUNT);
    assert.equal(ARRIVING_FILMED_X.length, FRAME_COUNT);
    assert.equal(CHAMELEON_LEFT_X.length, FRAME_COUNT);
    assert.equal(CHAMELEON_RIGHT_X.length, FRAME_COUNT);
  });

  it('loops seamlessly at REST_X = 1179.5', () => {
    assert.equal(LEAVING_X[0], REST_X);
    assert.equal(ARRIVING_FILMED_X[FRAME_COUNT - 1], REST_X);
  });

  it('skips repeated source clip frames 24, 49, 74, 99, 124, 149', () => {
    for (const skipped of [24, 49, 74, 99, 124, 149]) {
      assert.equal(SHOW_FRAMES.includes(skipped), false);
    }
  });
});

describe('filmedToShownX', () => {
  it('is fixed at rest position', () => {
    assert.ok(Math.abs(filmedToShownX(REST_X) - REST_X) < 0.05);
  });

  it('is strictly monotonically increasing across arriving range', () => {
    let prev = filmedToShownX(1179.5);
    for (let x = 1200; x <= 3600; x += 40) {
      const next = filmedToShownX(x);
      assert.ok(next > prev, `Expected ${next} > ${prev} at x=${x}`);
      prev = next;
    }
  });
});

describe('computeLayout across all screen sizes', () => {
  const viewports = [
    [320, 568],   // narrow phone
    [390, 844],   // standard phone
    [430, 932],   // large phone
    [667, 375],   // short landscape phone
    [768, 1024],  // portrait tablet
    [1024, 768],  // landscape tablet
    [1280, 720],  // laptop
    [1440, 900],  // desktop
    [1920, 1080], // full HD
    [2560, 1440], // widescreen
  ] as const;

  it('keeps scene, nav, copy, and card bounded with zero invalid geometry', () => {
    for (const [w, h] of viewports) {
      const l = computeLayout(w, h);
      assert.ok(l.scale >= 0.15, `scale too small at ${w}x${h}`);
      assert.ok(l.groundY > l.navBottom, `groundY below navBottom at ${w}x${h}`);
      assert.ok(l.paragraphLeft >= 16 && l.paragraphLeft < w - 120, `paragraphLeft out of bounds at ${w}x${h}`);
      assert.ok(l.cardWidth <= w - 20, `cardWidth overflows at ${w}x${h}`);
    }
  });
});

describe('scroll-driven touch-gated transitions & recoloring', () => {
  it('scroll segment keeps colorProgress strictly 0 before contact threshold', () => {
    const start = computeScrollSegment(0);
    assert.equal(start.oldTeaIndex, 0);
    assert.equal(start.newTeaIndex, 1);
    assert.equal(start.frameIndex, 0);
    assert.equal(start.hasTouched, false);
    assert.equal(start.colorProgress, 0);

    const midWalk = computeScrollSegment(0.5);
    assert.ok(midWalk.frameIndex > 0 && midWalk.frameIndex < TOUCH_CONTACT_FRAME);
    assert.equal(midWalk.hasTouched, false);
    assert.equal(midWalk.colorProgress, 0);

    const justBeforeTouch = computeScrollSegment(TOUCH_SCROLL_RATIO - 0.01);
    assert.equal(justBeforeTouch.hasTouched, false);
    assert.equal(justBeforeTouch.colorProgress, 0);
  });

  it('scroll segment triggers contact color shift only at and after frame 116', () => {
    const atTouch = computeScrollSegment(TOUCH_SCROLL_RATIO);
    assert.equal(atTouch.hasTouched, true);
    assert.ok(Math.abs(atTouch.frameIndex - TOUCH_CONTACT_FRAME) < 0.01);
    assert.equal(atTouch.colorProgress, 0);

    const postTouch = computeScrollSegment(0.9);
    assert.equal(postTouch.hasTouched, true);
    assert.ok(postTouch.frameIndex > TOUCH_CONTACT_FRAME);
    assert.ok(postTouch.colorProgress > 0 && postTouch.colorProgress < 1);

    const finalStop = computeScrollSegment(3);
    assert.equal(finalStop.oldTeaIndex, 3);
    assert.equal(finalStop.settledTeaIndex, 3);
  });

  it('backdrop and skin remain 100% old colour before frame 116, then morph head-to-tail', () => {
    assert.equal(computeBackdropMix(0), 0);
    assert.equal(computeBackdropMix(60), 0);
    assert.equal(computeBackdropMix(TOUCH_CONTACT_FRAME), 0);
    assert.ok(computeBackdropMix(132) > 0 && computeBackdropMix(132) < 1);
    assert.equal(computeBackdropMix(147), 1);

    assert.equal(computeSkinMix(0, 0), 0);
    assert.equal(computeSkinMix(100, 0), 0);
    assert.equal(computeSkinMix(TOUCH_CONTACT_FRAME, 0), 0);
    assert.ok(computeSkinMix(130, 0) > computeSkinMix(130, 1));
    assert.ok(computeSkinMixFromTouch(0.5, 0) > computeSkinMixFromTouch(0.5, 1));
    assert.equal(computeSkinMix(147, 1), 1);
  });

  it('card swap follows old -> swapping -> new phases', () => {
    assert.equal(computeCardSwap(null, false, 900).phase, 'old');
    assert.equal(computeCardSwap(0.05, false, 900).phase, 'swapping');
    const mid = computeCardSwap(0.3, false, 900);
    assert.equal(mid.phase, 'swapping');
    assert.ok(mid.oldOpacity === 0);
    assert.ok(mid.newOpacity > 0 && mid.newOpacity < 1);
    assert.equal(computeCardSwap(1.0, false, 900).phase, 'new');
  });

  it('flight step starts at A, ends at B, and fades after 96%', () => {
    const start = { x: 100, y: 760 };
    const end = { x: 1280, y: 56 };
    const s0 = computeFlightStep(0, start, end, 150, 20);
    assert.ok(Math.abs(s0.x - start.x) < 1e-4 && Math.abs(s0.y - start.y) < 1e-4);
    assert.equal(s0.opacity, 1);

    const sMid = computeFlightStep(0.5, start, end, 150, 20);
    assert.ok(sMid.scale > 0.8);
    assert.ok(sMid.rotateDeg < 0);

    const s1 = computeFlightStep(1, start, end, 150, 20);
    assert.ok(Math.abs(s1.x - end.x) < 1e-4 && Math.abs(s1.y - end.y) < 1e-4);
    assert.equal(s1.opacity, 0);
  });

  it('recolorPixel leaves neutral white/gray untouched', () => {
    const [r, g, b] = recolorPixel(0.8, 0.8, 0.8, TEAS[1].tint);
    assert.ok(Math.abs(r - 0.8) < 1e-5);
    assert.ok(Math.abs(g - 0.8) < 1e-5);
    assert.ok(Math.abs(b - 0.8) < 1e-5);
  });

  it('recolorPixel shifts saturated red toward blue for Blue Pea Tea', () => {
    const [r, , b] = recolorPixel(0.9, 0.15, 0.15, TEAS[1].tint);
    assert.ok(b > r, `Expected blue ${b} > red ${r}`);
  });

  it('getInterpolatedFrameMetrics smoothly interpolates between integer frames', () => {
    const a = getInterpolatedFrameMetrics(40);
    const mid = getInterpolatedFrameMetrics(40.5);
    const b = getInterpolatedFrameMetrics(41);
    assert.ok(mid.leavingX <= Math.max(a.leavingX, b.leavingX) + 1e-6);
    assert.ok(mid.leavingX >= Math.min(a.leavingX, b.leavingX) - 1e-6);
    assert.ok(Math.abs(mid.leavingX - (a.leavingX + b.leavingX) / 2) < 1e-4);
  });

  it('formatPrice formats Kenyan Shillings accurately', () => {
    assert.equal(formatPrice(85000), 'KSh 850');
    assert.equal(formatPrice(136000), 'KSh 1,360');
  });
});
