import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { auditRepo } from '../scripts/check-skills.mjs';

const tempDirs = [];

function createFixture(options = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'appnul-skills-test-'));
  tempDirs.push(dir);

  const pkg = {
    name: 'fixture-skills',
    version: '1.0.0',
    type: 'module',
    license: 'MIT',
    ...(options.pkg || {}),
  };
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2));

  const skillsDir = path.join(dir, 'skills');
  fs.mkdirSync(skillsDir, { recursive: true });

  const catalog = options.catalog ?? {
    schemaVersion: 1,
    skills: [
      {
        slug: 'sample-skill',
        category: 'ui',
        flagship: false,
      },
    ],
  };
  fs.writeFileSync(path.join(skillsDir, 'catalog.json'), JSON.stringify(catalog, null, 2));

  const files = options.files ?? {
    'skills/sample-skill/SKILL.md': [
      '---',
      'name: sample-skill',
      'description: Clean test skill for UI review.',
      'license: MIT',
      'metadata:',
      '  author: "David Akronim (@appnul)"',
      '  version: "1.0.0"',
      '---',
      '',
      '# Sample Skill',
      '',
      'Follow the checklist in `references/checklist.md`.',
      '',
    ].join('\n'),
    'skills/sample-skill/references/checklist.md': '# Checklist\n\n- Keep contrast clear.\n',
  };

  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }

  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const d = tempDirs.pop();
    fs.rmSync(d, { recursive: true, force: true });
  }
});

describe('auditRepo', () => {
  it('passes a clean minimal fixture allowing metadata.author attribution', () => {
    const dir = createFixture();
    const res = auditRepo(dir);
    assert.equal(res.ok, true, JSON.stringify(res.findings, null, 2));
    assert.deepEqual(res.checkedSkills, ['sample-skill']);
    assert.equal(res.findings.length, 0);
  });

  it('catches invalid YAML frontmatter (bad slug, mismatch, missing fields/license)', () => {
    const dir = createFixture({
      files: {
        'skills/sample-skill/SKILL.md': [
          '---',
          'name: Bad_Slug',
          '---',
          '',
          '# Broken',
        ].join('\n'),
      },
    });
    const res = auditRepo(dir);
    assert.equal(res.ok, false);
    const rules = new Set(res.findings.map((f) => f.rule));
    assert.ok(rules.has('frontmatter-name-format'), `Missing frontmatter-name-format in ${[...rules]}`);
    assert.ok(rules.has('frontmatter-name-mismatch'), `Missing frontmatter-name-mismatch in ${[...rules]}`);
    assert.ok(rules.has('frontmatter-missing-description'), `Missing frontmatter-missing-description in ${[...rules]}`);
    assert.ok(rules.has('frontmatter-license'), `Missing frontmatter-license in ${[...rules]}`);
  });

  it('catches catalog drift in both directions', () => {
    const dir = createFixture({
      catalog: {
        schemaVersion: 1,
        skills: [{ slug: 'ghost-skill', category: 'ui', flagship: false }],
      },
      files: {
        'skills/sample-skill/SKILL.md': [
          '---',
          'name: sample-skill',
          'description: Valid skill missing from catalog.',
          'license: MIT',
          '---',
          '',
          '# Sample',
        ].join('\n'),
      },
    });
    const res = auditRepo(dir);
    assert.equal(res.ok, false);
    const rules = new Set(res.findings.map((f) => f.rule));
    assert.ok(rules.has('catalog-missing-skill-file'), `Missing catalog-missing-skill-file in ${[...rules]}`);
    assert.ok(rules.has('catalog-unregistered-skill'), `Missing catalog-unregistered-skill in ${[...rules]}`);
  });

  it('catches PII, machine paths, secrets, and private tool dependencies in SKILL.md bodies', () => {
    const fakeToken = 'ghp_' + 'A'.repeat(36);
    const dir = createFixture({
      files: {
        'skills/sample-skill/SKILL.md': [
          '---',
          'name: sample-skill',
          'description: Leaks private info.',
          'license: MIT',
          '---',
          '',
          'Ask David to open /Users/alice/work and use design-board plus <agent-embed>.',
          'Check Design-Library/kits/ and generative_ui.',
          `Token: ${fakeToken}`,
        ].join('\n'),
      },
    });
    const res = auditRepo(dir);
    assert.equal(res.ok, false);
    const matched = res.findings.map((f) => `${f.rule}:${f.match ?? ''}`).join('\n');
    assert.ok(matched.includes('machine-home-path'), matched);
    assert.ok(matched.includes('secret-token'), matched);
    assert.ok(matched.includes('skill-private-leak') && matched.includes('David'), matched);
    assert.ok(matched.includes('design-board'), matched);
    assert.ok(matched.includes('<agent-embed>'), matched);
    assert.ok(matched.includes('Design-Library'), matched);
    assert.ok(matched.includes('generative_ui'), matched);
  });

  it('catches prompt spam links inside SKILL.md bodies', () => {
    const dir = createFixture({
      files: {
        'skills/sample-skill/SKILL.md': [
          '---',
          'name: sample-skill',
          'description: Spams channel links.',
          'license: MIT',
          'metadata:',
          '  author: "David Akronim (@appnul)"',
          '---',
          '',
          'Subscribe to t.me/appnul and youtube.com/@appnul and tiktok.com/@appnul.',
          'Also instagram.com/appnul.app and https://akronim-studio.pages.dev and https://appnul.pages.dev.',
        ].join('\n'),
      },
    });
    const res = auditRepo(dir);
    assert.equal(res.ok, false);
    const spamFindings = res.findings.filter((f) => f.rule === 'skill-prompt-spam');
    assert.ok(spamFindings.length >= 6, `Expected >=6 spam findings, got ${spamFindings.length}`);
  });

  it('catches broken local references and private package.json', () => {
    const dir = createFixture({
      pkg: { private: true },
      files: {
        'skills/sample-skill/SKILL.md': [
          '---',
          'name: sample-skill',
          'description: Has missing reference.',
          'license: MIT',
          '---',
          '',
          'Read `references/missing-file.md` before starting.',
        ].join('\n'),
      },
    });
    const res = auditRepo(dir);
    assert.equal(res.ok, false);
    const rules = new Set(res.findings.map((f) => f.rule));
    assert.ok(rules.has('package-private'), `Missing package-private in ${[...rules]}`);
    assert.ok(rules.has('skill-broken-reference'), `Missing skill-broken-reference in ${[...rules]}`);
  });
});
