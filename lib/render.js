'use strict';

const { EUR_LEX, ART_26, ANNEX_IV } = require('./sources');

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  amber: '\x1b[33m',
  grey: '\x1b[90m',
  cyan: '\x1b[36m'
};

function paint(enabled) {
  if (enabled) return C;
  return Object.fromEntries(Object.keys(C).map((k) => [k, '']));
}

function line(items, color, c) {
  return items
    .map((it) => `   ${color}${it.id}${c.reset}  ${it.label}${it.desc ? c.dim + ' — ' + it.desc + c.reset : ''}`)
    .join('\n');
}

function renderText(result, useColor) {
  const c = paint(useColor);
  const out = [];
  out.push('');
  out.push(`${c.bold}${c.cyan}Audit-in-a-Box™ — EU AI Act deployer scope${c.reset}`);
  out.push(`${c.dim}Regulation (EU) 2024/1689 · scoping tool, not legal advice${c.reset}`);
  out.push('');
  out.push(`Role: ${c.bold}${result.role}${c.reset}    Annex III area: ${c.bold}${result.annexArea}${c.reset}    High-risk: ${c.bold}${result.highRisk ? 'yes' : 'no'}${c.reset}`);

  if (!result.highRisk) {
    out.push('');
    result.notes.forEach((n) => out.push(`${c.amber}!${c.reset} ${n}`));
    out.push('');
    return out.join('\n');
  }

  if (result.article26) {
    out.push('');
    out.push(`${c.bold}Article 26 — deployer obligations${c.reset}  ${c.dim}${ART_26}${c.reset}`);
    out.push('');
    out.push(`${c.green}Always apply (universal):${c.reset}`);
    out.push(line(result.article26.universal, c.green, c));
    out.push('');
    if (result.article26.conditional.length) {
      out.push(`${c.amber}Triggered by your answers:${c.reset}`);
      out.push(line(result.article26.conditional, c.amber, c));
    } else {
      out.push(`${c.dim}No conditional paragraphs triggered.${c.reset}`);
    }
  }

  if (result.annexIv) {
    out.push('');
    out.push(`${c.bold}Annex IV — demand letter to your provider${c.reset}  ${c.dim}${ANNEX_IV}${c.reset}`);
    out.push('');
    out.push(`${c.green}Always demand (baseline):${c.reset}`);
    out.push(line(result.annexIv.always, c.green, c));
    out.push('');
    out.push(`${c.amber}Pre-deployment evidence (audit-time hot zones):${c.reset}`);
    out.push(line(result.annexIv.evidence, c.amber, c));
    out.push('');
    out.push(`${c.grey}Provider internal-only (do not insist on full disclosure):${c.reset}`);
    out.push(line(result.annexIv.internal, c.grey, c));
  }

  if (result.tier) {
    out.push('');
    out.push(`${c.bold}Estimated scope:${c.reset} ${result.tier}`);
  }

  if (result.notes.length) {
    out.push('');
    result.notes.forEach((n) => out.push(`${c.amber}!${c.reset} ${n}`));
  }

  out.push('');
  out.push(`${c.dim}Source of record: ${EUR_LEX}${c.reset}`);
  out.push(`${c.cyan}Full audit → https://eucomplyhub.com (Audit-in-a-Box™)${c.reset}`);
  out.push('');
  return out.join('\n');
}

function renderJson(result) {
  return JSON.stringify(result, null, 2);
}

function renderMarkdown(result) {
  const md = [];
  md.push('# Audit-in-a-Box™ — EU AI Act deployer scope');
  md.push('');
  md.push('_Regulation (EU) 2024/1689 · scoping tool, not legal advice._');
  md.push('');
  md.push(`- **Role:** ${result.role}`);
  md.push(`- **Annex III area:** ${result.annexArea}`);
  md.push(`- **High-risk:** ${result.highRisk ? 'yes' : 'no'}`);
  md.push('');
  if (result.article26) {
    md.push('## Article 26 — deployer obligations');
    md.push('');
    md.push('**Always apply (universal):**');
    md.push('');
    result.article26.universal.forEach((p) => md.push(`- \`${p.id}\` ${p.label} — ${p.desc}`));
    md.push('');
    md.push('**Triggered by your answers:**');
    md.push('');
    if (result.article26.conditional.length) {
      result.article26.conditional.forEach((p) => md.push(`- \`${p.id}\` ${p.label} — ${p.desc}`));
    } else {
      md.push('- _None triggered._');
    }
    md.push('');
  }
  if (result.annexIv) {
    md.push('## Annex IV — demand letter to your provider');
    md.push('');
    md.push('**Always demand (baseline):**');
    md.push('');
    result.annexIv.always.forEach((s) => md.push(`- \`${s.id}\` ${s.label}`));
    md.push('');
    md.push('**Pre-deployment evidence (audit-time hot zones):**');
    md.push('');
    result.annexIv.evidence.forEach((s) => md.push(`- \`${s.id}\` ${s.label}`));
    md.push('');
    md.push('**Provider internal-only:**');
    md.push('');
    result.annexIv.internal.forEach((s) => md.push(`- \`${s.id}\` ${s.label}`));
    md.push('');
  }
  if (result.tier) {
    md.push(`**Estimated scope:** ${result.tier}`);
    md.push('');
  }
  if (result.notes.length) {
    result.notes.forEach((n) => md.push(`> ${n}`));
    md.push('');
  }
  md.push(`Source of record: ${EUR_LEX}`);
  md.push('');
  md.push('Full audit → https://eucomplyhub.com (Audit-in-a-Box™)');
  md.push('');
  return md.join('\n');
}

module.exports = { renderText, renderJson, renderMarkdown };
