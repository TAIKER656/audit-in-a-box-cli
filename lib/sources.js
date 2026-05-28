'use strict';

// EU AI Act — Regulation (EU) 2024/1689
// All descriptions verified against EUR-Lex on 2026-05-27 (Article 26) and
// 2026-05-28 (Annex IV). Sources:
//   https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689
//   https://artificialintelligenceact.eu/article/26/
//   https://artificialintelligenceact.eu/annex/4/

const EUR_LEX = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689';
const ART_26 = 'https://artificialintelligenceact.eu/article/26/';
const ANNEX_IV = 'https://artificialintelligenceact.eu/annex/4/';

// Article 26 — Obligations of deployers of high-risk AI systems (12 paragraphs).
// Universal: apply to every deployer of a high-risk AI system.
const ARTICLE_26_UNIVERSAL = [
  { id: '26(1)', label: 'Instructions compliance', desc: 'Technical and organisational measures to use the system in accordance with the instructions for use.' },
  { id: '26(2)', label: 'Human oversight assignment', desc: 'Assign human oversight to natural persons with the necessary competence, training and authority (see Article 14).' },
  { id: '26(3)', label: 'Scope clarifier', desc: 'Obligations 26(1)/26(2) are without prejudice to other deployer obligations under Union or national law.' },
  { id: '26(5)', label: 'Monitor + report', desc: 'Monitor operation per the instructions; inform the provider and suspend use on serious-incident or risk indication.' },
  { id: '26(6)', label: 'Log retention', desc: 'Keep automatically generated logs for a period appropriate to the purpose, at least six months (unless other law differs).' },
  { id: '26(12)', label: 'Authority cooperation', desc: 'Cooperate with the relevant competent authorities on any action concerning the high-risk AI system.' }
];

// Conditional: apply only when the named trigger is present.
const ARTICLE_26_CONDITIONAL = [
  { id: '26(4)', label: 'Input data control', trigger: 'controlsInputData', desc: 'Where the deployer controls input data, ensure it is relevant and sufficiently representative for the intended purpose.' },
  { id: '26(7)', label: 'Worker notification', trigger: 'workplace', desc: 'Before workplace deployment, inform workers and their representatives that they will be subject to the high-risk AI system.' },
  { id: '26(8)', label: 'EU database registration', trigger: 'publicSector', desc: 'Public-authority / EU-institution deployers register use in the EU database (Articles 49 and 60).' },
  { id: '26(9)', label: 'DPIA inputs', trigger: 'gdpr', desc: 'Where a GDPR or Directive (EU) 2016/680 data protection impact assessment applies, use the provider information to carry it out.' },
  { id: '26(10)', label: 'Pre-authorisation', trigger: 'lawEnforcementBiometric', desc: 'For post-remote biometric identification in law enforcement, obtain prior authorisation from a judicial or administrative authority.' },
  { id: '26(11)', label: 'Affected-person notice', trigger: 'affectsPersons', desc: 'Where the system makes or assists decisions about natural persons, inform those persons that they are subject to its use.' }
];

// Annex IV — Technical documentation referred to in Article 11(1).
// Produced by the PROVIDER. A deployer requests these from the provider.
// 9 top-level sections; section 2 has subsections (a)-(h).
const ANNEX_IV_SECTIONS = {
  // Baseline — always request before signing.
  always: [
    { id: '§1', label: 'System description + intended purpose' },
    { id: '§2(a-h)', label: 'Development methodology (methods, design, architecture, data, oversight, changes, validation, cybersecurity)' },
    { id: '§3', label: 'Monitoring, functioning and control (capabilities, limitations, accuracy, input-data specs, human oversight)' },
    { id: '§7', label: 'Harmonised standards applied (published in the OJEU); where none apply, the solutions adopted to meet Chapter III' },
    { id: '§8', label: 'Copy of the EU declaration of conformity (Article 47 — 10-year retention)' }
  ],
  // Audit-time hot zones — request as pre-deployment evidence.
  evidence: [
    { id: '§2(f)', label: 'Pre-determined changes to the system and its performance' },
    { id: '§2(g)', label: 'Validation and testing procedures, including test logs and reports dated and signed by the responsible persons' },
    { id: '§6', label: 'Relevant changes made by the provider through the system lifecycle' },
    { id: '§9', label: 'Post-market monitoring system (plan per Article 72(3))' }
  ],
  // Provider's internal compliance asset — do not insist on full disclosure.
  internal: [
    { id: '§4', label: 'Appropriateness of the chosen performance metrics' },
    { id: '§5', label: 'Risk management system per Article 9 (continuous, iterative; 4 steps under Art. 9(2))' }
  ]
};

// Annex III high-risk areas (Article 6(2)). 'none' => not high-risk on this basis.
const ANNEX_III_AREAS = [
  { value: 'biometrics', label: 'Biometrics (remote identification, categorisation, emotion recognition)' },
  { value: 'critical-infrastructure', label: 'Critical infrastructure (safety components)' },
  { value: 'education', label: 'Education and vocational training' },
  { value: 'employment', label: 'Employment, worker management, access to self-employment' },
  { value: 'essential-services', label: 'Access to essential private/public services (e.g. credit, benefits)' },
  { value: 'law-enforcement', label: 'Law enforcement' },
  { value: 'migration', label: 'Migration, asylum and border control' },
  { value: 'justice', label: 'Administration of justice and democratic processes' },
  { value: 'none', label: 'None of the above' }
];

module.exports = {
  EUR_LEX,
  ART_26,
  ANNEX_IV,
  ARTICLE_26_UNIVERSAL,
  ARTICLE_26_CONDITIONAL,
  ANNEX_IV_SECTIONS,
  ANNEX_III_AREAS
};
