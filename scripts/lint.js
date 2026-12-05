import fs from 'fs';
import path from 'path';
import { transform } from 'esbuild';

const ROOTS = ['server', 'client/src', 'scripts'];
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', '.playwright-cli']);

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

let errors = 0;
let checked = 0;

for (const root of ROOTS) {
  const files = walk(path.resolve(process.cwd(), root));
  for (const file of files) {
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      console.error(`TypeScript file forbidden in plain-JS codebase: ${file}`);
      errors += 1;
      continue;
    }
    if (!file.endsWith('.js') && !file.endsWith('.jsx')) continue;
    const code = fs.readFileSync(file, 'utf8');
    const loader = file.endsWith('.jsx') ? 'jsx' : 'js';
    try {
      await transform(code, { loader, format: 'esm', sourcefile: file });
      checked += 1;
    } catch (err) {
      console.error(`Syntax error in ${file}:`, err.message);
      errors += 1;
    }
  }
}

if (errors > 0) {
  console.error(`Lint failed with ${errors} error(s) across ${checked} checked files.`);
  process.exit(1);
}

console.log(`Lint passed: ${checked} plain JS/JSX files verified with zero syntax errors.`);
