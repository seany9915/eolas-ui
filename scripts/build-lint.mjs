import path from 'node:path';
import { rolldown } from 'rolldown';

const ENTRY = path.resolve('packages/eolas-ui/lint/src/index.mjs');
const OUTPUT = path.resolve('packages/eolas-ui/lint/index.mjs');

export async function buildLintPlugin() {
  const bundle = await rolldown({
    input: ENTRY,
    external: [/^node:/],
  });
  try {
    await bundle.write({
      file: OUTPUT,
      format: 'esm',
      banner: '// Auto-generated from packages/eolas-ui/lint/src/ via scripts/build-lint.mjs. Do not edit directly.',
    });
  } finally {
    await bundle.close();
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isDirectRun) {
  await buildLintPlugin();
  console.log('Successfully bundled packages/eolas-ui/lint/index.mjs');
}
