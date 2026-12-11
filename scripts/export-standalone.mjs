import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const UPSTREAM_ASSETS = path.join(process.env.POE2_UPSTREAM_DIR || path.join(ROOT, 'upstream'), 'assets');

const toDataUri = (file) => {
  const buf = fs.readFileSync(path.join(UPSTREAM_ASSETS, file));
  return 'data:image/webp;base64,' + buf.toString('base64');
};

const template = fs.readFileSync(path.join(ROOT, 'src', 'template.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'src', 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(ROOT, 'src', 'planner.js'), 'utf8');
const treeDataRaw = fs.readFileSync(path.join(ROOT, 'generated', 'tree-data.json'), 'utf8');

const spriteUris = {
  frame: toDataUri('frame.webp'),
  skills: toDataUri('skills.webp'),
  skillsDisabled: toDataUri('skills-disabled.webp'),
  groupBg: toDataUri('group-background.webp'),
};

const safeScript = (s) => s.replace(/<\/script/gi, '<\\/script');

const inlineData =
  `window.__TREE_DATA__=${safeScript(treeDataRaw)};\n` +
  `window.__SPRITE_DATA_URIS__=${JSON.stringify(spriteUris)};`;

const html = template
  .replace('/*__INLINE_CSS__*/', () => css)
  .replace('/*__INLINE_DATA__*/', () => inlineData)
  .replace('/*__INLINE_JS__*/', () => safeScript(js));

const outPath = path.join(ROOT, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');

const sizeMB = (fs.statSync(outPath).size / 1048576).toFixed(2);
console.log(`Exported standalone HTML: ${outPath} (${sizeMB} MB)`);
