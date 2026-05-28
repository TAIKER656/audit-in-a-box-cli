#!/usr/bin/env node
'use strict';

const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');
const fs = require('node:fs');
const path = require('node:path');

const { QUESTIONS } = require('../lib/questions');
const { scope } = require('../lib/decisionTree');
const { renderText, renderJson, renderMarkdown } = require('../lib/render');

const HELP = `
audit-in-a-box — EU AI Act Article 26 deployer scoping in 60 seconds

Usage:
  npx audit-in-a-box                 Interactive Q&A
  npx audit-in-a-box --json          Output JSON (non-interactive needs flags)
  npx audit-in-a-box --report FILE   Save a Markdown report
  npx audit-in-a-box --no-color      Disable ANSI colours
  npx audit-in-a-box --help          Show this help

Non-interactive flags (skip the prompts):
  --role <deployer|provider|both>
  --area <biometrics|critical-infrastructure|education|employment|
          essential-services|law-enforcement|migration|justice|none>
  --input-data --workplace --affects-persons --gdpr
  --public-sector --le-biometric        (boolean flags; presence = yes)

Privacy: runs locally, stores nothing, no telemetry.
Not legal advice — a scoping aid. Full audit at https://eucomplyhub.com
`;

function parseArgs(argv) {
  const opts = { json: false, color: true, report: null, help: false, flags: {} };
  const boolFlags = new Set(
    QUESTIONS.filter((q) => q.type === 'bool').map((q) => q.flag)
  );
  const valueFlags = new Map(
    QUESTIONS.filter((q) => q.type === 'choice').map((q) => [q.flag, q.key])
  );
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--no-color') opts.color = false;
    else if (a === '--report') opts.report = argv[++i];
    else if (boolFlags.has(a)) {
      const q = QUESTIONS.find((x) => x.flag === a);
      opts.flags[q.key] = true;
    } else if (valueFlags.has(a)) {
      opts.flags[valueFlags.get(a)] = argv[++i];
    }
  }
  return opts;
}

function answersFromFlags(flags) {
  // Fill defaults: any unspecified boolean question is false.
  const answers = {};
  for (const q of QUESTIONS) {
    if (q.type === 'bool') answers[q.key] = flags[q.key] === true;
    else answers[q.key] = flags[q.key];
  }
  return answers;
}

function hasRequiredFlags(flags) {
  return Boolean(flags.role && flags.annexArea);
}

async function ask(rl, q, answers) {
  if (q.type === 'choice') {
    stdout.write(`\n${q.prompt}\n`);
    q.choices.forEach((ch, i) => stdout.write(`  ${i + 1}) ${ch.label}\n`));
    while (true) {
      const raw = (await rl.question('> ')).trim();
      const n = Number(raw);
      if (Number.isInteger(n) && n >= 1 && n <= q.choices.length) {
        return q.choices[n - 1].value;
      }
      const byValue = q.choices.find((ch) => ch.value === raw.toLowerCase());
      if (byValue) return byValue.value;
      stdout.write('  Please enter a number from the list.\n');
    }
  }
  // bool
  while (true) {
    const raw = (await rl.question(`\n${q.prompt} (y/n) `)).trim().toLowerCase();
    if (['y', 'yes'].includes(raw)) return true;
    if (['n', 'no', ''].includes(raw)) return false;
    stdout.write('  Please answer y or n.\n');
  }
}

async function runInteractive() {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  const answers = {};
  try {
    for (const q of QUESTIONS) {
      if (q.when && !q.when(answers)) {
        if (q.type === 'bool') answers[q.key] = false;
        continue;
      }
      answers[q.key] = await ask(rl, q, answers);
    }
  } finally {
    rl.close();
  }
  return answers;
}

function emit(result, opts) {
  if (opts.json) {
    stdout.write(renderJson(result) + '\n');
  } else {
    stdout.write(renderText(result, opts.color && stdout.isTTY !== false) + '\n');
  }
  if (opts.report) {
    const target = path.resolve(opts.report);
    fs.writeFileSync(target, renderMarkdown(result), 'utf8');
    stdout.write(`\nReport saved: ${target}\n`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    stdout.write(HELP);
    return;
  }
  let answers;
  if (hasRequiredFlags(opts.flags)) {
    answers = answersFromFlags(opts.flags);
  } else if (stdin.isTTY) {
    answers = await runInteractive();
  } else {
    stdout.write(HELP);
    stdout.write('\nNo TTY and missing --role/--area flags. Nothing to scope.\n');
    process.exitCode = 1;
    return;
  }
  emit(scope(answers), opts);
}

main().catch((err) => {
  process.stderr.write(`audit-in-a-box error: ${err.message}\n`);
  process.exitCode = 1;
});
