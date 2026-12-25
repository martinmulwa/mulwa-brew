import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDragTransform,
  computeInfiniteDragProgress,
  computeShowcaseMetrics,
  evaluateSwipeCommit,
  formatSlideNumber,
  getAdjacentIndices,
  resolveSlideDirection,
  stepIndex,
  wrapIndex,
} from './carousel';

test('wrapIndex handles negative, overflow, and normal values', () => {
  assert.equal(wrapIndex(0, 4), 0);
  assert.equal(wrapIndex(4, 4), 0);
  assert.equal(wrapIndex(-1, 4), 3);
  assert.equal(wrapIndex(5, 4), 1);
  assert.equal(wrapIndex(2, 0), 0);
});

test('stepIndex advances and rewinds with wraparound', () => {
  assert.equal(stepIndex(38, 1, 39), 0);
  assert.equal(stepIndex(0, -1, 39), 38);
  assert.equal(stepIndex(1, 1, 39), 2);
});

test('getAdjacentIndices wraps cleanly at both ends for infinite looping', () => {
  assert.deepEqual(getAdjacentIndices(0, 39), { prevIndex: 38, nextIndex: 1 });
  assert.deepEqual(getAdjacentIndices(38, 39), { prevIndex: 37, nextIndex: 0 });
  assert.deepEqual(getAdjacentIndices(5, 39), { prevIndex: 4, nextIndex: 6 });
  assert.deepEqual(getAdjacentIndices(0, 1), { prevIndex: 0, nextIndex: 0 });
});

test('resolveSlideDirection takes the shortest circular path', () => {
  assert.equal(resolveSlideDirection(0, 1, 4), 'next');
  assert.equal(resolveSlideDirection(3, 0, 4), 'next');
  assert.equal(resolveSlideDirection(0, 3, 4), 'prev');
  assert.equal(resolveSlideDirection(2, 1, 4), 'prev');
});

test('computeDragTransform applies soft resistance and caps rotation', () => {
  const neutral = computeDragTransform(0);
  assert.equal(neutral.offsetX, 0);
  assert.equal(neutral.rotateDeg, 0);

  const right = computeDragTransform(180);
  assert.ok(right.offsetX > 90 && right.offsetX < 180);
  assert.ok(right.rotateDeg > 0 && right.rotateDeg <= 6);

  const left = computeDragTransform(-400);
  assert.ok(left.offsetX < -90);
  assert.ok(left.rotateDeg < 0 && left.rotateDeg >= -6);
});

test('computeInfiniteDragProgress reports live peek direction and bounded reveal progress', () => {
  const idle = computeInfiniteDragProgress(0, 600);
  assert.equal(idle.progress, 0);
  assert.equal(idle.peekDirection, null);

  const nextDrag = computeInfiniteDragProgress(-180, 600);
  assert.equal(nextDrag.peekDirection, 'next');
  assert.ok(nextDrag.offsetX < 0);
  assert.ok(nextDrag.progress > 0.6 && nextDrag.progress <= 1);

  const prevDrag = computeInfiniteDragProgress(420, 600);
  assert.equal(prevDrag.peekDirection, 'prev');
  assert.ok(prevDrag.offsetX > 0);
  assert.equal(prevDrag.progress, 1);
});

test('evaluateSwipeCommit responds swiftly to flicks, drags, and ignores vertical scrolls', () => {
  assert.equal(evaluateSwipeCommit(-48, 8, 220), 1);
  assert.equal(evaluateSwipeCommit(48, 8, 220), -1);
  assert.equal(evaluateSwipeCommit(-26, 4, 65), 1);
  assert.equal(evaluateSwipeCommit(25, 3, 70), -1);
  assert.equal(evaluateSwipeCommit(16, 4, 300), 0);
  assert.equal(evaluateSwipeCommit(-18, 90, 200), 0);
});

test('computeShowcaseMetrics guarantees >= 44px non-overlapping arrows across all screen sizes', () => {
  const viewports: readonly [number, number][] = [
    [320, 568], // iPhone SE portrait
    [360, 640], // Small Android
    [375, 812], // iPhone mini/X
    [390, 844], // iPhone 14
    [430, 932], // iPhone Pro Max
    [568, 320], // Tiny landscape phone
    [667, 375], // iPhone SE landscape
    [844, 390], // iPhone 14 landscape
    [768, 1024], // iPad portrait
    [820, 1180], // iPad Air portrait
    [1024, 768], // iPad landscape
    [1280, 600], // Compact laptop
    [1280, 720], // Laptop HD
    [1440, 900], // Desktop
    [1920, 1080], // Full HD widescreen
    [2560, 1440], // Ultrawide
  ];

  for (const [w, h] of viewports) {
    const m = computeShowcaseMetrics(w, h);
    assert.ok(m.arrowSizePx >= 44, `Arrow target too small at ${w}x${h}: ${m.arrowSizePx}`);
    assert.equal(m.arrowsOverlapPanel, false, `Arrows overlap panel at ${w}x${h}`);
    assert.ok(m.panelWidthPx >= 140, `Panel too narrow at ${w}x${h}: ${m.panelWidthPx}`);
    assert.ok(m.panelHeightPx >= 180, `Panel too short at ${w}x${h}: ${m.panelHeightPx}`);
    if (m.mode === 'side-by-side') {
      const totalWidth =
        m.stagePaddingX * 2 + m.arrowSizePx * 2 + m.panelWidthPx + m.stageGapPx + m.asideWidthPx;
      assert.ok(totalWidth <= w, `Overflow at ${w}x${h}: ${totalWidth} > ${w}`);
    } else {
      assert.ok(m.panelWidthPx <= w - m.stagePaddingX * 2 + 1, `Horizontal overflow at ${w}x${h}`);
    }
  }
});

test('formatSlideNumber renders zero-padded 1-based numbers', () => {
  assert.equal(formatSlideNumber(0, 4), '01');
  assert.equal(formatSlideNumber(3, 4), '04');
  assert.equal(formatSlideNumber(4, 4), '01');
});
