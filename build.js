const esbuild = require('esbuild');
const path = require('path');

const chromeMockPlugin = {
  name: 'chrome-mock',
  setup(build) {
    build.onResolve({ filter: /^chrome:\/\/resources\/js\/assert\.js$/ }, args => {
      return { path: path.resolve(__dirname, 'mock_chrome.ts') }
    });
    build.onResolve({ filter: /^chrome:\/\/resources\/js\/load_time_data\.js$/ }, args => {
      return { path: path.resolve(__dirname, 'mock_chrome.ts') }
    });
    build.onResolve({ filter: /^\.\.\/constants\.js$/ }, args => {
      return { path: path.resolve(__dirname, 'mock_constants.ts') }
    });
  },
}

esbuild.build({
  entryPoints: ['dino_game/offline.ts'],
  bundle: true,
  outfile: 'dist/bundle.js',
  plugins: [chromeMockPlugin],
  format: 'iife',
  globalName: 'DinoGame',
}).then(() => {
  console.log('Build successful!');
}).catch(() => process.exit(1));
