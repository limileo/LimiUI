import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

// TypeScript 7 exposes its manifest but no longer exports the bin/tsc subpath.
export function tscPath(project = process.cwd()) {
  const require = createRequire(resolve(project, 'package.json'));
  const manifest = require.resolve('typescript/package.json');
  return resolve(dirname(manifest), require(manifest).bin.tsc);
}
