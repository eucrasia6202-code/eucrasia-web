import { build } from 'vite';

async function run() {
  try {
    await build({
      root: 'c:/Users/VRND/OneDrive/Pictures/eurica',
      build: {
        minify: false,
        sourcemap: false
      }
    });
    console.log('BUILD SUCCESS');
  } catch (e) {
    console.error('BUILD FAILED', e);
  }
}

run();
