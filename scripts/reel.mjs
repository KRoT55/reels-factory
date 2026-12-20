// Cross-platform runner (Windows/macOS/Linux) without --props quoting hassle.
//   node scripts/reel.mjs example           -> voice + render
//   node scripts/reel.mjs example --no-voice -> render only (reel.json already exists)
//   other flags are passed to remotion render, e.g. --concurrency=4
import {spawnSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';

console.error('reels-factory · made by KRoT55 · github.com/KRoT55');

const [slug, ...flags] = process.argv.slice(2);
if (!slug) {
  console.error('Usage: node scripts/reel.mjs <slug> [--no-voice]');
  process.exit(1);
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, {stdio: 'inherit', shell: process.platform === 'win32'});
  if (r.status !== 0) process.exit(r.status ?? 1);
};

if (!flags.includes('--no-voice')) {
  run(process.platform === 'win32' ? 'python' : 'python3', ['scripts/voice.py', slug]);
}
mkdirSync('out', {recursive: true});
const propsFile = `out/.props-${slug}.json`; // file instead of JSON on the command line
writeFileSync(propsFile, JSON.stringify({slug}));
const extra = flags.filter((f) => f !== '--no-voice'); // other flags go to remotion render
run('npx', ['remotion', 'render', 'Reel', `out/${slug}.mp4`, `--props=${propsFile}`, ...extra]);
console.log(`\nDone: out/${slug}.mp4`);
