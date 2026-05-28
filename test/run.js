'use strict';

// Zero-dependency assertions over the pure decision-tree logic.
const assert = require('node:assert/strict');
const { scope, article26Cluster } = require('../lib/decisionTree');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ok  ${name}`);
}

function ids(arr) {
  return arr.map((x) => x.id);
}

// 1. Universal cluster is always the canonical 6 (incl. 26(3)).
test('universal cluster = 6 paragraphs incl 26(3)', () => {
  const { universal } = article26Cluster({});
  assert.deepEqual(ids(universal), ['26(1)', '26(2)', '26(3)', '26(5)', '26(6)', '26(12)']);
});

// 2. Mid-market SaaS profile: employment, controls data, workplace, affects persons, gdpr.
test('mid-market employment profile triggers 26(4)(7)(9)(11)', () => {
  const r = scope({
    role: 'deployer',
    annexArea: 'employment',
    controlsInputData: true,
    workplace: true,
    affectsPersons: true,
    gdpr: true,
    publicSector: false,
    lawEnforcementBiometric: false
  });
  assert.equal(r.highRisk, true);
  assert.deepEqual(ids(r.article26.conditional), ['26(4)', '26(7)', '26(9)', '26(11)']);
  assert.ok(r.tier.startsWith('TIER 3'));
});

// 3. No triggers => empty conditional, TIER 1.
test('high-risk with no triggers => no conditional, TIER 1', () => {
  const r = scope({
    role: 'deployer',
    annexArea: 'essential-services',
    controlsInputData: false,
    workplace: false,
    affectsPersons: false,
    gdpr: false,
    publicSector: false,
    lawEnforcementBiometric: false
  });
  assert.deepEqual(ids(r.article26.conditional), []);
  assert.ok(r.tier.startsWith('TIER 1'));
});

// 4. Not high-risk => no article26, advisory note only.
test('annexArea none => not high-risk, no cluster', () => {
  const r = scope({ role: 'deployer', annexArea: 'none' });
  assert.equal(r.highRisk, false);
  assert.equal(r.article26, undefined);
  assert.ok(r.notes.length >= 1);
});

// 5. Provider role => provider note, no deployer cluster.
test('provider role => provider note, no deployer cluster', () => {
  const r = scope({ role: 'provider', annexArea: 'biometrics' });
  assert.equal(r.article26, undefined);
  assert.ok(r.notes.some((n) => /Article 16/.test(n)));
});

// 6. Annex IV demand letter buckets present for deployer high-risk.
test('deployer high-risk => annex IV always/evidence/internal buckets', () => {
  const r = scope({ role: 'deployer', annexArea: 'employment' });
  assert.ok(ids(r.annexIv.always).includes('§8'));
  assert.ok(ids(r.annexIv.evidence).includes('§2(g)'));
  assert.ok(ids(r.annexIv.internal).includes('§5'));
});

// 7. Law-enforcement biometric triggers 26(10).
test('LE biometric triggers 26(10)', () => {
  const r = scope({
    role: 'deployer',
    annexArea: 'law-enforcement',
    lawEnforcementBiometric: true
  });
  assert.ok(ids(r.article26.conditional).includes('26(10)'));
});

console.log(`\n${passed} tests passed.`);
