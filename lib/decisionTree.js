'use strict';

const {
  ARTICLE_26_UNIVERSAL,
  ARTICLE_26_CONDITIONAL,
  ANNEX_IV_SECTIONS
} = require('./sources');

// answers shape:
// {
//   role: 'deployer' | 'provider' | 'both',
//   annexArea: <one of ANNEX_III_AREAS values>,
//   controlsInputData: bool,
//   workplace: bool,
//   publicSector: bool,
//   gdpr: bool,
//   lawEnforcementBiometric: bool,
//   affectsPersons: bool
// }

function isHighRisk(answers) {
  return answers.annexArea && answers.annexArea !== 'none';
}

function actsAsDeployer(answers) {
  return answers.role === 'deployer' || answers.role === 'both';
}

function actsAsProvider(answers) {
  return answers.role === 'provider' || answers.role === 'both';
}

// Article 26 deployer cluster for a high-risk deployment.
function article26Cluster(answers) {
  const universal = ARTICLE_26_UNIVERSAL.slice();
  const conditional = ARTICLE_26_CONDITIONAL.filter((p) => answers[p.trigger] === true);
  return { universal, conditional };
}

// Annex IV demand letter — what to request from the provider.
function annexIvDemandLetter() {
  return {
    always: ANNEX_IV_SECTIONS.always.slice(),
    evidence: ANNEX_IV_SECTIONS.evidence.slice(),
    internal: ANNEX_IV_SECTIONS.internal.slice()
  };
}

// Rough scoping tier — an ESTIMATE, not a quote. Driven by how many
// conditional triggers fire (breadth of obligations).
function scopeTier(answers) {
  if (!isHighRisk(answers)) return 'NOT high-risk on an Annex III basis';
  const triggers = ARTICLE_26_CONDITIONAL.filter((p) => answers[p.trigger] === true).length;
  if (triggers >= 4) return 'TIER 3 — broad deployer obligations (multiple triggers)';
  if (triggers >= 1) return 'TIER 2 — mid-market deployer';
  return 'TIER 1 — narrow high-risk deployment';
}

// Top-level scope. Returns a structured result the renderers consume.
function scope(answers) {
  const highRisk = isHighRisk(answers);
  const result = {
    role: answers.role,
    annexArea: answers.annexArea,
    highRisk,
    isDeployer: actsAsDeployer(answers),
    isProvider: actsAsProvider(answers),
    notes: []
  };

  if (!highRisk) {
    result.notes.push(
      'Your use does not fall in an Annex III high-risk area. The high-risk obligations (Articles 8-26) likely do not apply. Article 50 transparency duties may still apply (e.g. chatbots, synthetic media).'
    );
    return result;
  }

  if (actsAsDeployer(answers)) {
    result.article26 = article26Cluster(answers);
    result.annexIv = annexIvDemandLetter();
    result.tier = scopeTier(answers);
  }

  if (actsAsProvider(answers)) {
    result.notes.push(
      'As a provider you produce the full Annex IV technical documentation yourself (Article 11) and carry the Article 16 provider obligations — not the Article 26 deployer cluster.'
    );
  }

  return result;
}

module.exports = {
  scope,
  article26Cluster,
  annexIvDemandLetter,
  scopeTier,
  isHighRisk,
  actsAsDeployer,
  actsAsProvider
};
