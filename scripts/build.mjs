import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function copyDirRecursive(srcDir, dstDir, skipFiles = new Set()) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      if (skipFiles.has(srcPath)) continue;
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function getDirBytes(dirPath) {
  let total = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      total += getDirBytes(full);
    } else if (entry.isFile()) {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

export function buildSite(rootDir) {
  const skillsDir = path.join(rootDir, 'skills');
  const siteDir = path.join(rootDir, 'site');
  const outDir = path.join(rootDir, 'dist-site');

  const catalogPath = path.join(skillsDir, 'catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const rawSkills = {};
  const rawFiles = [];

  const templatePath = path.join(siteDir, 'index.html');
  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  if (!templateHtml.includes('__SKILLS_PAYLOAD__')) {
    throw new Error('site/index.html is missing required __SKILLS_PAYLOAD__ marker');
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  copyDirRecursive(siteDir, outDir, new Set([templatePath]));

  for (const skill of catalog.skills) {
    const slug = skill.slug;
    const srcSkillPath = path.join(skillsDir, slug, 'SKILL.md');
    const content = fs.readFileSync(srcSkillPath, 'utf8');
    rawSkills[slug] = content;

    const rawRel = `raw/${slug}/SKILL.md`;
    const dstSkillPath = path.join(outDir, rawRel);
    fs.mkdirSync(path.dirname(dstSkillPath), { recursive: true });
    fs.writeFileSync(dstSkillPath, content);
    rawFiles.push(rawRel);
  }

  const safePayload = JSON.stringify({ catalog, rawSkills }).replace(/</g, '\\u003c');
  const finalHtml = templateHtml.replace('__SKILLS_PAYLOAD__', () => safePayload);
  fs.writeFileSync(path.join(outDir, 'index.html'), finalHtml);

  const totalBytes = getDirBytes(outDir);
  return {
    outDir,
    skillCount: catalog.skills.length,
    rawFiles,
    totalBytes,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const result = buildSite(rootDir);
  console.log(
    `Built dist-site/ (${result.skillCount} skills, ${result.rawFiles.length} raw SKILL.md files, ${(result.totalBytes / 1024).toFixed(1)} KB total).`
  );
}
