// docs/kit-reference.md must match the kit (2026-12-06): builders search it instead of opening kit files, so a stale
// line sends them to a function that is not there. Fix a failure with: bun tools/kitref.mjs (in engine/).
// Run from engine/:  bun test
import { test, expect } from 'bun:test';
import fs from 'node:fs';
import { build, OUT } from '../tools/kitref.mjs';

test('docs/kit-reference.md is up to date (run bun tools/kitref.mjs)', async () => {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  expect(now === (await build())).toBe(true);
});
