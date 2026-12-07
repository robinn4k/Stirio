// Copy the static web app into www/ — the folder Capacitor bundles into the
// iOS app (capacitor.config.json → webDir). There is no transpile step yet:
// the app still compiles JSX in the WebView with the vendored Babel.
//
//   npm run build:www
//
// Everything at the repo root is copied except dev-only folders and large
// assets the app never loads at runtime (see EXCLUDE).

import { cpSync, rmSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');

const EXCLUDE = new Set([
  '.git', '.github', '.claude', 'node_modules', 'www', 'ios', 'ios-assets',
  'tools', 'tests', 'docs', 'scripts', 'prompts', 'games-r3f-demo',
  'data/euvs-books',            // 240 MB of source texts; the app only reads data/euvs-catalog.json
  'package.json', 'package-lock.json', 'vitest.config.js', 'capacitor.config.json',
  'firebase.json', 'firestore.rules', 'database.rules.json',
  'CLAUDE.md', 'README.md', 'LICENSE', '.gitignore',
]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let files = 0;
let bytes = 0;
const copy = (rel) => {
  if (EXCLUDE.has(rel)) return;
  const src = join(root, rel);
  const st = statSync(src);
  if (st.isDirectory()) {
    for (const name of readdirSync(src)) copy(rel ? `${rel}/${name}` : name);
    return;
  }
  cpSync(src, join(out, rel), { force: true });
  files += 1;
  bytes += st.size;
};
for (const name of readdirSync(root)) {
  if (name.startsWith('.') && name !== '.well-known') continue;
  copy(name);
}

// Marker the page can read if it ever needs to know it was built for native.
writeFileSync(join(out, 'native-build.json'), JSON.stringify({ builtAt: new Date().toISOString() }) + '\n');

console.log(`www/ ready: ${files} files, ${(bytes / 1048576).toFixed(1)} MB → ${relative(root, out)}/`);
