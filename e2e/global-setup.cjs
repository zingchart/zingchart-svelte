// Bundles the real component + real zingchart for the browser, once per run.
const fs = require('fs');
const path = require('path');
const { rollup } = require('rollup');
const svelte = require('rollup-plugin-svelte');
const resolve = require('@rollup/plugin-node-resolve').default;

module.exports = async function globalSetup() {
  const dist = path.join(__dirname, 'dist');
  fs.mkdirSync(dist, { recursive: true });

  const bundle = await rollup({
    input: path.join(__dirname, 'entry.js'),
    plugins: [svelte(), resolve({ browser: true, exportConditions: ['svelte'] })],
    onwarn(warning, warn) {
      // zingchart uses eval internally
      if (warning.code === 'EVAL' && /node_modules.zingchart/.test(warning.id)) return;
      warn(warning);
    }
  });
  await bundle.write({ file: path.join(dist, 'bundle.js'), format: 'iife', name: 'ZingChartSvelteBundle' });
  await bundle.close();

  fs.writeFileSync(path.join(dist, 'index.html'), `<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"><style>html,body{margin:0;background:#fff}</style></head>
  <body><script src="bundle.js"></script></body>
</html>
`);
};
