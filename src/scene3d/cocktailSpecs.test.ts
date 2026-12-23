import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeMixPhases,
  DRINK_3D_SPECS,
  getGlassCavityMetrics,
  iceBounceEase,
  MIX_STAGES,
} from './cocktailSpecs';

describe('cocktail 3D mixing choreography', () => {
  it('starts at an empty chilled glass at progress 0', () => {
    const start = computeMixPhases(0);
    assert.equal(start.stage, 'glass');
    assert.equal(start.stageIndex, 0);
    assert.equal(start.iceDrop, 0);
    assert.equal(start.pourAmount, 0);
    assert.equal(start.liquidLevel, 0);
    assert.equal(start.mixBlend, 0);
    assert.equal(start.garnishDrop, 0);
    assert.equal(start.detailsReveal, 0);
  });

  it('progresses cleanly through ice, pour, mix, and serve phases', () => {
    assert.equal(computeMixPhases(0.28).stage, 'ice');
    assert.equal(computeMixPhases(0.52).stage, 'pour');
    assert.equal(computeMixPhases(0.72).stage, 'mix');
    assert.equal(computeMixPhases(0.95).stage, 'serve');
    assert.ok(computeMixPhases(0.52).pourAmount > 0.8);
    assert.ok(computeMixPhases(0.72).spoonPresence > 0.8);
    assert.ok(computeMixPhases(0.72).stirIntensity > 0.3);
  });

  it('finishes with a full, mixed, garnished cocktail and revealed details at progress 1', () => {
    const end = computeMixPhases(1);
    assert.equal(end.stage, 'serve');
    assert.equal(end.pourAmount, 0);
    assert.equal(end.jiggerPresence, 0);
    assert.equal(end.spoonPresence, 0);
    assert.equal(end.liquidLevel, 1);
    assert.equal(end.mixBlend, 1);
    assert.equal(end.garnishDrop, 1);
    assert.equal(end.detailsReveal, 1);
  });

  it('keeps liquidLevel and mixBlend monotonically non-decreasing across scroll', () => {
    let prevLiquid = -1;
    let prevMix = -1;
    for (let i = 0; i <= 100; i++) {
      const state = computeMixPhases(i / 100);
      assert.ok(state.liquidLevel >= prevLiquid, `liquid decreased at ${i}%`);
      assert.ok(state.mixBlend >= prevMix, `mixBlend decreased at ${i}%`);
      prevLiquid = state.liquidLevel;
      prevMix = state.mixBlend;
    }
  });

  it('clamps out-of-range scroll progress safely', () => {
    assert.deepEqual(computeMixPhases(-0.5), computeMixPhases(0));
    assert.deepEqual(computeMixPhases(2.0), computeMixPhases(1));
  });

  it('produces valid bounce easing endpoints for dropping ice', () => {
    assert.equal(iceBounceEase(0), 0);
    assert.equal(iceBounceEase(1), 1);
    assert.ok(iceBounceEase(0.5) > 0 && iceBounceEase(0.5) < 1);
  });

  it('defines matching specs for all 4 signature hero cocktails and valid glass cavities', () => {
    assert.equal(MIX_STAGES.length, 5);
    const heroIds = ['hibiscus', 'blue-pea', 'ginger', 'green-tea'] as const;
    for (const id of heroIds) {
      const spec = DRINK_3D_SPECS[id];
      assert.ok(spec, `missing 3D spec for ${id}`);
      const cavity = getGlassCavityMetrics(spec.glassKind);
      assert.ok(cavity.cavityTopY > cavity.cavityBottomY);
      assert.ok(cavity.rimY >= cavity.cavityTopY);
      assert.ok(cavity.cavityRadiusAt(0.5) > 0.1);
      assert.ok(cavity.cavityRadiusAt(1) <= cavity.maxOuterRadius);
    }
  });
});
