// Tests for the BOVYN Extractor scoring engine, ranking, and goal planner.
// Run with: node --test
//
// These exercise the pure logic exported from app.js. The values below were
// derived by hand from the published v2 scoring formulas and cross-checked
// against the live functions, so a regression in any weight, penalty, or
// bonus will fail a test rather than pass silently.

const test = require('node:test');
const assert = require('node:assert');

const bovyn = require('../app.js');
const {
  FIRMS,
  CATEGORIES,
  clamp,
  calcTrustReputation,
  calcAllScores,
  calcROI,
  runPlanner,
} = bovyn;

function firm(uid) {
  const f = FIRMS.find((x) => x.uid === uid);
  assert.ok(f, `fixture firm "${uid}" must exist in FIRMS`);
  return f;
}

// ---------------------------------------------------------------------------
// Module surface
// ---------------------------------------------------------------------------

test('module exposes the pure scoring and planner functions', () => {
  for (const name of ['calcTrustReputation', 'calcAllScores', 'calcROI', 'runPlanner', 'clamp']) {
    assert.strictEqual(typeof bovyn[name], 'function', `${name} should be exported as a function`);
  }
  assert.ok(Array.isArray(FIRMS) && FIRMS.length > 0, 'FIRMS should be a non-empty array');
});

// ---------------------------------------------------------------------------
// Scoring math: a known firm scores exactly as the formula dictates
// ---------------------------------------------------------------------------

test('clamp keeps a value inside its bounds', () => {
  assert.strictEqual(clamp(20, 0, 15), 15, 'over-max clamps down to max');
  assert.strictEqual(clamp(-3, 0, 15), 0, 'under-min clamps up to min');
  assert.strictEqual(clamp(8, 0, 15), 8, 'in-range value passes through');
});

test('Apex 50K (frequent payout issues) scores the expected breakdown', () => {
  // Apex: trustpilot 4.5 (no penalty), payout 'frequent' -6, founded 2021
  // (age 5, no bonus), large community 0, 5 known issues (>=4) -3, rule
  // changes -2  =>  15 - 6 - 3 - 2 = 4
  const apex = firm('apex_50k');
  assert.strictEqual(calcTrustReputation(apex), 4, 'trust reputation');

  const s = calcAllScores(apex);
  assert.strictEqual(s.tr, 4, 'tr');
  assert.strictEqual(s.sv, 18, 'survivability is full (EOD trailing offset by lock-at-target bonus)');
  assert.strictEqual(s.composite, 77, 'composite total');
});

test('Topstep 50K trust reflects its decade-plus track record', () => {
  // Topstep: trustpilot 4.2 (<4.3) -1, payout 'rare' -1, founded 2012
  // (age 14, >=10) +3, large community 0, 2 known issues (>=2) -1,
  // rule changes -2  =>  15 - 1 - 1 + 3 - 1 - 2 = 13
  assert.strictEqual(calcTrustReputation(firm('topstep_50k')), 13);
});

test('composite always equals the sum of the nine category scores', () => {
  for (const f of FIRMS) {
    const s = calcAllScores(f);
    const sum = CATEGORIES.reduce((acc, c) => acc + s[c.key], 0);
    assert.strictEqual(s.composite, sum, `composite mismatch for ${f.uid}`);
  }
});

test('every category score stays within its declared maximum', () => {
  for (const f of FIRMS) {
    const s = calcAllScores(f);
    for (const c of CATEGORIES) {
      assert.ok(s[c.key] >= 0 && s[c.key] <= c.max, `${f.uid} ${c.key}=${s[c.key]} out of 0..${c.max}`);
    }
  }
});

test('calcROI computes the cost-capped monthly extraction for Apex 50K', () => {
  // totalCost = eval 207 (+0 activation) = 207
  // monthlyExtract = min(50000 * 0.05 * 0.90 = 2250, cap 2000 * 2 payouts = 4000) = 2250
  // ratio = round(2250/207 * 10)/10 = 10.9
  const roi = calcROI(firm('apex_50k'));
  assert.strictEqual(roi.totalCost, 207);
  assert.strictEqual(roi.monthlyExtract, 2250);
  assert.strictEqual(roi.ratio, 10.9);
});

// ---------------------------------------------------------------------------
// Ranking order
// ---------------------------------------------------------------------------

test('ranking the 50K accounts by composite is correctly ordered', () => {
  const ranked = FIRMS
    .filter((f) => f.accountSize === 50000)
    .map((f) => ({ uid: f.uid, composite: calcAllScores(f).composite }))
    .sort((a, b) => b.composite - a.composite);

  // The list must be monotonically non-increasing.
  for (let i = 1; i < ranked.length; i++) {
    assert.ok(ranked[i - 1].composite >= ranked[i].composite, 'descending order broken');
  }

  // MFF Core 50K is the highest-scoring 50K account in the dataset.
  assert.strictEqual(ranked[0].uid, 'mff_50k_core', 'top 50K account');
  assert.ok(ranked[0].composite > ranked[ranked.length - 1].composite, 'top beats bottom');
});

// ---------------------------------------------------------------------------
// Edge cases
// ---------------------------------------------------------------------------

test('an unknown firm with no reputation record gets a neutral trust score', () => {
  // No REPUTATION entry => neutral 7 (the documented fallback). Also a
  // missing-dimension case: the object lacks every other field.
  assert.strictEqual(calcTrustReputation({ id: 'does_not_exist' }), 7);
});

test('runPlanner with an empty firm pool returns an empty plan list', () => {
  // No firm has this id, so the filter yields nothing. The planner must not
  // throw and must report zero plans.
  const result = runPlanner(5000, 30, {
    firmFilter: '__no_such_firm__',
    platform: null,
    experience: 'any',
    copyTrade: false,
  });
  assert.deepStrictEqual(result.plans, [], 'no plans for an unmatched firm filter');
  assert.strictEqual(result.target, 5000);
});

// ---------------------------------------------------------------------------
// Goal planner: a known target produces a sane plan
// ---------------------------------------------------------------------------

test('goal planner reverse-calculates account counts from a cash target', () => {
  // A small target should need fewer accounts than a large one for the same firm.
  const small = runPlanner(2000, 30, { firmFilter: 'mff', platform: null, experience: 'any', copyTrade: false });
  const big = runPlanner(100000, 30, { firmFilter: 'mff', platform: null, experience: 'any', copyTrade: false });

  const smallTop = small.plans.find((p) => p.eligible);
  const bigTop = big.plans[0];

  assert.ok(smallTop, 'small target has at least one eligible plan');
  assert.strictEqual(smallTop.accountsNeeded, 1, 'a 2K target needs a single MFF account');

  assert.ok(bigTop.accountsNeeded > smallTop.accountsNeeded, 'a bigger target needs more accounts');
  assert.strictEqual(bigTop.exceedsMax, true, 'a 100K target on MFF blows past its 3-account cap');
});

test('goal planner flags firms whose first payout misses a tight deadline', () => {
  // With a 6-day deadline, firms requiring 7+ trading days to first payout
  // must be marked ineligible with a clear elimination reason.
  const result = runPlanner(5000, 6, { firmFilter: null, platform: null, experience: 'any', copyTrade: false });
  const ineligible = result.plans.filter((p) => !p.eligible);

  assert.ok(ineligible.length > 0, 'a 6-day deadline should eliminate some firms');
  assert.match(ineligible[0].elimination_reason, /First payout takes \d+ days minimum/);

  // Eligible plans are sorted ahead of ineligible ones.
  const firstIneligibleIdx = result.plans.findIndex((p) => !p.eligible);
  const lastEligibleIdx = result.plans.map((p) => p.eligible).lastIndexOf(true);
  if (firstIneligibleIdx !== -1 && lastEligibleIdx !== -1) {
    assert.ok(lastEligibleIdx < firstIneligibleIdx, 'eligible plans precede ineligible ones');
  }
});

test('platform filter narrows the pool to firms on that platform', () => {
  // Only Topstep runs on TopstepX, so a topstepx filter must yield Topstep only.
  const result = runPlanner(5000, 30, { firmFilter: null, platform: 'topstepx', experience: 'any', copyTrade: false });
  const ids = [...new Set(result.plans.map((p) => p.firm.id))];
  assert.deepStrictEqual(ids, ['topstep']);
});
