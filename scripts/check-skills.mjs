import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist-site', '.board', '.wrangler']);
const SKIP_FILES = new Set(['package-lock.json']);
const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.md',
  '.html',
  '.css',
  '.yml',
  '.yaml',
  '.svg',
  '.txt',
]);

const GENERIC_RULES = [
  {
    rule: 'machine-home-path',
    pattern: /(?:\/Users\/[A-Za-z0-9][A-Za-z0-9._-]*|C:\\\\?Users\\\\?[A-Za-z0-9][A-Za-z0-9._-]*|\/home\/[A-Za-z0-9][A-Za-z0-9._-]*)/g,
    message: 'Absolute user home directory path detected',
  },
  {
    rule: 'secret-token',
    pattern: /(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9]{24,})/g,
    message: 'Potential API key or personal access token detected',
  },
  {
    rule: 'deprecated-handle',
    pattern: /(?:@vibeapps|@appnull\b)/gi,
    message: 'Deprecated or misspelled channel handle detected',
  },
];

const SKILL_PRIVATE_LEAKS = [
  { label: 'David', pattern: /\bDavid\b/i },
  { label: 'design-board', pattern: /design-board/i },
  { label: '<agent-embed>', pattern: /<agent-embed>/i },
  { label: 'Design-Library', pattern: /Design-Library/i },
  { label: 'generative_ui', pattern: /generative_ui/i },
];

const SKILL_PROMPT_SPAM = [
  { label: 't.me/appnul', pattern: /t\.me\/appnul/i },
  { label: 'youtube.com/@appnul', pattern: /youtube\.com\/@appnul/i },
  { label: 'tiktok.com/@appnul', pattern: /tiktok\.com\/@appnul/i },
  { label: 'instagram.com/appnul.app', pattern: /instagram\.com\/appnul\.app/i },
  { label: 'appnul.pages.dev', pattern: /appnul\.pages\.dev/i },
  { label: 'akronim-studio.pages.dev', pattern: /akronim-studio\.pages\.dev/i },
];

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL_REF_RE = /\b(references\/[A-Za-z0-9._/-]+\.(?:md|html|txt|json|m?js|py))\b/g;

function collectFiles(rootDir, currentDir = rootDir, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(currentDir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      collectFiles(rootDir, fullPath, out);
    } else if (entry.isFile()) {
      if (SKIP_FILES.has(entry.name)) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (TEXT_EXTENSIONS.has(ext) || entry.name === 'LICENSE') {
        out.push(fullPath);
      }
    }
  }
  return out;
}

function unquote(raw) {
  const trimmed = raw.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
  }
  return trimmed;
}

export function parseFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: null, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  const eofEndIdx = endIdx === -1 && normalized.endsWith('\n---') ? normalized.length - 4 : endIdx;
  if (eofEndIdx === -1) {
    return { data: null, body: normalized };
  }
  const yamlBlock = normalized.slice(4, eofEndIdx);
  const body = endIdx === -1 ? '' : normalized.slice(endIdx + 5);

  const data = {};
  const lines = yamlBlock.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (/^\s/.test(line)) continue;

    const m = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!m) continue;
    const key = m[1];
    const rest = (m[2] ?? '').trim();

    if (rest === '>-' || rest === '>' || rest === '|' || rest === '|-') {
      const folded = rest.startsWith('>');
      const parts = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || !lines[i + 1].trim())) {
        i++;
        parts.push(lines[i].trim());
      }
      data[key] = folded ? parts.filter(Boolean).join(' ') : parts.join('\n').trim();
    } else if (rest === '') {
      const map = {};
      let sawMap = false;
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || !lines[i + 1].trim())) {
        const nextLine = lines[i + 1];
        if (!nextLine.trim() || nextLine.trim().startsWith('#')) {
          i++;
          continue;
        }
        const sub = nextLine.match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!sub) break;
        sawMap = true;
        map[sub[1]] = unquote(sub[2]);
        i++;
      }
      data[key] = sawMap ? map : '';
    } else {
      data[key] = unquote(rest);
    }
  }

  return { data, body };
}

export function auditRepo(rootDir) {
  const findings = [];
  const checkedSkills = [];

  const pkgPath = path.join(rootDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (pkg.private === true) {
        findings.push({
          rule: 'package-private',
          file: 'package.json',
          message: 'package.json must not have "private": true',
        });
      }
    } catch (err) {
      findings.push({
        rule: 'invalid-package-json',
        file: 'package.json',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const files = collectFiles(rootDir);
  for (const absFile of files) {
    const relFile = path.relative(rootDir, absFile).split(path.sep).join('/');
    if (relFile === 'scripts/check-skills.mjs' || relFile.startsWith('tests/')) continue;
    const content = fs.readFileSync(absFile, 'utf8');
    for (const { rule, pattern, message } of GENERIC_RULES) {
      pattern.lastIndex = 0;
      const match = pattern.exec(content);
      if (match) {
        findings.push({ rule, file: relFile, match: match[0], message });
      }
    }
  }

  const skillsDir = path.join(rootDir, 'skills');
  const catalogPath = path.join(skillsDir, 'catalog.json');
  let catalogSlugs = new Set();

  if (!fs.existsSync(catalogPath)) {
    findings.push({
      rule: 'catalog-missing',
      file: 'skills/catalog.json',
      message: 'skills/catalog.json is missing',
    });
  } else {
    try {
      const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
      if (!Array.isArray(catalog.skills)) {
        findings.push({
          rule: 'catalog-invalid',
          file: 'skills/catalog.json',
          message: 'skills/catalog.json must contain a "skills" array',
        });
      } else {
        for (const entry of catalog.skills) {
          const slug = entry?.slug;
          if (typeof slug !== 'string' || !SLUG_RE.test(slug)) {
            findings.push({
              rule: 'catalog-invalid-slug',
              file: 'skills/catalog.json',
              match: String(slug ?? ''),
              message: 'Catalog skill slug must be lowercase kebab-case',
            });
            continue;
          }
          if (catalogSlugs.has(slug)) {
            findings.push({
              rule: 'catalog-duplicate-slug',
              file: 'skills/catalog.json',
              match: slug,
              message: `Duplicate catalog slug: ${slug}`,
            });
            continue;
          }
          catalogSlugs.add(slug);
          const skillFile = path.join(skillsDir, slug, 'SKILL.md');
          if (!fs.existsSync(skillFile)) {
            findings.push({
              rule: 'catalog-missing-skill-file',
              file: `skills/${slug}/SKILL.md`,
              match: slug,
              message: `Catalog entry "${slug}" has no SKILL.md on disk`,
            });
          }
        }
      }
    } catch (err) {
      findings.push({
        rule: 'catalog-invalid-json',
        file: 'skills/catalog.json',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const diskSlugs = [];
  if (fs.existsSync(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        diskSlugs.push(entry.name);
      }
    }
  }
  diskSlugs.sort();

  for (const folder of diskSlugs) {
    const skillDir = path.join(skillsDir, folder);
    const skillPath = path.join(skillDir, 'SKILL.md');
    const relSkill = `skills/${folder}/SKILL.md`;

    if (!catalogSlugs.has(folder)) {
      findings.push({
        rule: 'catalog-unregistered-skill',
        file: relSkill,
        match: folder,
        message: `Skill folder "${folder}" is not listed in skills/catalog.json`,
      });
    }

    if (!fs.existsSync(skillPath)) {
      findings.push({
        rule: 'skill-missing-file',
        file: relSkill,
        match: folder,
        message: `Skill folder "${folder}" is missing SKILL.md`,
      });
      continue;
    }

    checkedSkills.push(folder);
    const raw = fs.readFileSync(skillPath, 'utf8');
    const { data, body } = parseFrontmatter(raw);

    if (!data) {
      findings.push({
        rule: 'frontmatter-missing',
        file: relSkill,
        message: 'SKILL.md is missing valid YAML frontmatter block',
      });
      continue;
    }

    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const description = typeof data.description === 'string' ? data.description.trim() : '';
    const license = typeof data.license === 'string' ? data.license.trim() : '';

    if (!name || !SLUG_RE.test(name) || name.length > 64) {
      findings.push({
        rule: 'frontmatter-name-format',
        file: relSkill,
        match: name,
        message: 'Frontmatter "name" must be lowercase kebab-case (1-64 chars)',
      });
    }
    if (name !== folder) {
      findings.push({
        rule: 'frontmatter-name-mismatch',
        file: relSkill,
        match: `${name} != ${folder}`,
        message: `Frontmatter "name" (${name}) must match folder name (${folder})`,
      });
    }
    if (!description) {
      findings.push({
        rule: 'frontmatter-missing-description',
        file: relSkill,
        message: 'Frontmatter "description" is required',
      });
    } else if (description.length > 1024) {
      findings.push({
        rule: 'frontmatter-description-length',
        file: relSkill,
        match: `${description.length} chars`,
        message: 'Frontmatter "description" must be <= 1024 characters',
      });
    }
    if (license !== 'MIT') {
      findings.push({
        rule: 'frontmatter-license',
        file: relSkill,
        match: license,
        message: 'Frontmatter "license" must be MIT',
      });
    }

    for (const leak of SKILL_PRIVATE_LEAKS) {
      if (leak.pattern.test(body)) {
        findings.push({
          rule: 'skill-private-leak',
          file: relSkill,
          match: leak.label,
          message: `Private reference "${leak.label}" found inside SKILL.md body`,
        });
      }
    }

    for (const spam of SKILL_PROMPT_SPAM) {
      if (spam.pattern.test(body)) {
        findings.push({
          rule: 'skill-prompt-spam',
          file: relSkill,
          match: spam.label,
          message: `Promotional link "${spam.label}" found inside SKILL.md body (keep attribution in metadata.author, README, or website)`,
        });
      }
    }

    LOCAL_REF_RE.lastIndex = 0;
    const seenRefs = new Set();
    let refMatch;
    while ((refMatch = LOCAL_REF_RE.exec(body)) !== null) {
      const refRel = refMatch[1];
      if (seenRefs.has(refRel)) continue;
      seenRefs.add(refRel);
      const refAbs = path.join(skillDir, refRel);
      if (!fs.existsSync(refAbs)) {
        findings.push({
          rule: 'skill-broken-reference',
          file: relSkill,
          match: refRel,
          message: `Referenced local file "${refRel}" does not exist`,
        });
      }
    }
  }

  return {
    ok: findings.length === 0,
    checkedSkills,
    scannedFiles: files.length,
    findings,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const result = auditRepo(rootDir);
  if (!result.ok) {
    console.error(`Skill audit FAILED (${result.findings.length} finding(s) across ${result.scannedFiles} files):`);
    for (const f of result.findings) {
      console.error(`  - [${f.rule}] ${f.file}: ${f.message}${f.match ? ` (${f.match})` : ''}`);
    }
    process.exit(1);
  }
  console.log(`Skill audit PASSED (${result.checkedSkills.length} skills, ${result.scannedFiles} files scanned, 0 findings).`);
}
