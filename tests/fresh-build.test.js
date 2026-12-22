// Fresh-checkout build guards (2026-12-23).
// The manual Cloudflare deploy workflow runs scripts/build_dist.js
// directly on a fresh checkout — no `npm run build`, no `npm ci` — so
// .bundle/ and node_modules/ do not exist. Run #2 failed with
// ".bundle/manifest.json is missing". build_dist.js must therefore
// generate the bundle itself when the manifest is missing, installing
// devDependencies from the lockfile and retrying once if bundle.js
// cannot run. These checks pin that behaviour so the deploy path
// cannot regress to requiring a manual bundle step.
'use strict';
const fs = require('fs');
const path = require('path');
const { DIR, collector } = require('./helpers');

async function run() {
  const c = collector();
  const src = fs.readFileSync(path.join(DIR, 'scripts', 'build_dist.js'), 'utf8');

  c.check('build_dist auto-generates bundle when manifest missing',
    src.includes('ensureBundle') && src.includes("path.join(__dirname, 'bundle.js')"), '');
  c.check('build_dist installs from lockfile and retries once',
    src.includes("'ci', '--ignore-scripts'"), '');
  c.check('build_dist no longer fails on missing manifest',
    !src.includes('manifest.json is missing — run'), '');
  c.check('ensureBundle runs before applyBundle',
    src.indexOf('ensureBundle') < src.indexOf('applyBundle'), '');

  return { pass: c.pass, fail: c.fail };
}

module.exports = { run };
if (require.main === module) {
  run().then((r) => {
    console.log('fresh-build: ' + r.pass + ' passed, ' + r.fail + ' failed');
    process.exit(r.fail ? 1 : 0);
  });
}
