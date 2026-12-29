import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildSite } from '../scripts/build.mjs';

const tempDirs = [];

function createFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'appnul-build-test-'));
  tempDirs.push(dir);

  const skillBody = [
    '---',
    'name: demo-skill',
    'description: Demo skill containing </script> test string.',
    'license: MIT',
    '---',
    '',
    '# Demo Skill',
    '',
    'Never break out of </script> tags when embedded inline.',
    '',
  ].join('\n');

  const write = (rel, content) => {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  };

  write('skills/catalog.json', JSON.stringify({
    schemaVersion: 1,
    skills: [{ slug: 'demo-skill', category: 'ui', flagship: true }],
  }, null, 2));
  write('skills/demo-skill/SKILL.md', skillBody);
  write('site/index.html', '<!doctype html><html><body><script id="skills-payload" type="application/json">__SKILLS_PAYLOAD__</script></body></html>');
  write('site/_headers', '/*\n  X-Content-Type-Options: nosniff\n');
  write('site/robots.txt', 'User-agent: *\nAllow: /\n');
  write('site/assets/img/sample.txt', 'asset-ok');

  return { dir, skillBody };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('buildSite', () => {
  it('embeds escaped JSON payload, copies raw SKILL.md byte-for-byte, and copies static assets', () => {
    const { dir, skillBody } = createFixture();
    const res = buildSite(dir);

    assert.equal(res.skillCount, 1);
    assert.deepEqual(res.rawFiles, ['raw/demo-skill/SKILL.md']);
    assert.ok(res.totalBytes > 0);

    const outHtml = fs.readFileSync(path.join(res.outDir, 'index.html'), 'utf8');
    assert.ok(!outHtml.includes('__SKILLS_PAYLOAD__'), 'Placeholder must be replaced');
    assert.ok(!outHtml.includes('</script> test string'), 'Raw </script> must be escaped');
    assert.ok(outHtml.includes('\\u003c/script>'), 'Escaped \\u003c/script> must be present');

    const match = outHtml.match(/<script id="skills-payload" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(match, 'Payload script tag must remain intact');
    const parsed = JSON.parse(match[1]);
    assert.equal(parsed.rawSkills['demo-skill'], skillBody);
    assert.equal(parsed.catalog.skills[0].slug, 'demo-skill');

    const rawCopy = fs.readFileSync(path.join(res.outDir, 'raw/demo-skill/SKILL.md'), 'utf8');
    assert.equal(rawCopy, skillBody);

    assert.ok(fs.existsSync(path.join(res.outDir, '_headers')));
    assert.ok(fs.existsSync(path.join(res.outDir, 'robots.txt')));
    assert.equal(fs.readFileSync(path.join(res.outDir, 'assets/img/sample.txt'), 'utf8'), 'asset-ok');
  });

  it('throws if site/index.html is missing the __SKILLS_PAYLOAD__ marker', () => {
    const { dir } = createFixture();
    fs.writeFileSync(path.join(dir, 'site/index.html'), '<!doctype html><html><body>no marker</body></html>');
    assert.throws(() => buildSite(dir), /__SKILLS_PAYLOAD__/);
  });
});
