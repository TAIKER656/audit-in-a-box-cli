'use strict';

const { ANNEX_III_AREAS } = require('./sources');

// Ordered question set. `type` drives the interactive prompt and flag parsing.
// `when` gates a question on prior answers.
const QUESTIONS = [
  {
    key: 'role',
    type: 'choice',
    flag: '--role',
    prompt: 'Are you the deployer or the provider of the AI system?',
    choices: [
      { value: 'deployer', label: 'Deployer — I use an AI system under my own authority' },
      { value: 'provider', label: 'Provider — I develop / place the system on the market' },
      { value: 'both', label: 'Both — I deploy a system I also build' }
    ]
  },
  {
    key: 'annexArea',
    type: 'choice',
    flag: '--area',
    prompt: 'Which Annex III high-risk area does your use fall under?',
    choices: ANNEX_III_AREAS
  },
  {
    key: 'controlsInputData',
    type: 'bool',
    flag: '--input-data',
    prompt: 'Do you control the input data fed to the system?',
    when: (a) => a.annexArea !== 'none'
  },
  {
    key: 'workplace',
    type: 'bool',
    flag: '--workplace',
    prompt: 'Is this deployed in a workplace (affecting workers)?',
    when: (a) => a.annexArea !== 'none'
  },
  {
    key: 'affectsPersons',
    type: 'bool',
    flag: '--affects-persons',
    prompt: 'Does the system make or assist decisions about natural persons (e.g. customers)?',
    when: (a) => a.annexArea !== 'none'
  },
  {
    key: 'gdpr',
    type: 'bool',
    flag: '--gdpr',
    prompt: 'Does your use process personal data (GDPR / Directive 2016/680)?',
    when: (a) => a.annexArea !== 'none'
  },
  {
    key: 'publicSector',
    type: 'bool',
    flag: '--public-sector',
    prompt: 'Are you a public authority or EU institution?',
    when: (a) => a.annexArea !== 'none'
  },
  {
    key: 'lawEnforcementBiometric',
    type: 'bool',
    flag: '--le-biometric',
    prompt: 'Is this post-remote biometric identification used for law enforcement?',
    when: (a) => a.annexArea === 'biometrics' || a.annexArea === 'law-enforcement'
  }
];

module.exports = { QUESTIONS };
