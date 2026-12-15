import svelte from 'rollup-plugin-svelte';
import resolve from '@rollup/plugin-node-resolve';
import { readFileSync } from 'fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)));

const name = pkg.name
	.replace(/^(@\S+\/)?(svelte-)?(\S+)/, '$3')
	.replace(/^\w/, m => m.toUpperCase())
	.replace(/-\w/g, m => m[1].toUpperCase());

// Standalone bundles (ES + UMD) for the CDN only; not shipped in the npm package.
export default {
	input: 'src/index.js',
	output: [
		{
			file: 'lib/index.mjs',
			format: 'es',
		},
		{
			file: 'lib/index.js',
			format: 'umd',
			name
		}
	],
	plugins: [
		svelte(),
		resolve({ browser: true, exportConditions: ['svelte'] })
	],
	onwarn: function(warning, warn) {
		// Suppress warnings about ZingChart's use of eval
		if(warning.code === 'EVAL' && /node_modules.zingchart/.test(warning.id)) return;

		warn(warning);
	}
};
