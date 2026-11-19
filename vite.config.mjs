import glsl from 'vite-plugin-glsl';
import { createHtmlPlugin } from 'vite-plugin-html';
import {qrcode} from 'vite-plugin-qrcode'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';
import path from "path";
import { defineConfig } from 'vite';

export default defineConfig({
	base: '/',
	root: path.join(__dirname, "src"),
	plugins: [
		glsl({
			include: ['**/*.glsl', '**/*.vert', '**/*.frag'],
			root: '/',  // or try: defaultExtension: 'glsl'
		}),
		createHtmlPlugin(),
		qrcode(),
		ViteImageOptimizer({
			png: { quality: 80 },
			jpeg: { quality: 80 },
			jpg: { quality: 80 },
			webp: { quality: 80 },
			avif: { quality: 65 },
			svg: { multipass: true },
		})
	],
	server: {
		host: '0.0.0.0',
		watch: {
			usePolling: true
		}
	},
	build: {
		outDir: path.resolve(__dirname, 'src/dist'),
		rollupOptions: {
			input: {
				main: path.resolve(__dirname, 'src/index.html'),
				psdRemake: path.resolve(__dirname, 'src/psd-remake/index.html'),
				threeJsExperiment: path.resolve(__dirname, 'src/three-js-experiment/index.html'),
				threeJsExperiment2: path.resolve(__dirname, 'src/three-js-experiment-2/index.html'),
				threeJsExperiment3: path.resolve(__dirname, 'src/three-js-experiment-3/index.html'),
				threeJsExperiment4: path.resolve(__dirname, 'src/three-js-experiment-4/index.html'),
				threeJsExperiment5: path.resolve(__dirname, 'src/three-js-experiment-5/index.html'),
				threeJsExperiment6: path.resolve(__dirname, 'src/three-js-experiment-6/index.html'),
				threeJsExperiment7: path.resolve(__dirname, 'src/three-js-experiment-7/index.html'),
				touchdesignerReel: path.resolve(__dirname, 'src/touchdesigner-reel/index.html'),
				motionGraphicsReel: path.resolve(__dirname, 'src/motion-graphics-reel/index.html'),
				projects: path.resolve(__dirname, 'src/projects/index.html'),
				comfyui: path.resolve(__dirname, 'src/comfyui/index.html'),
				reels: path.resolve(__dirname, 'src/reels/index.html'),
				creativeCoding: path.resolve(__dirname, 'src/creative-coding/index.html'),
				webDevelopment: path.resolve(__dirname, 'src/web-development/index.html'),
				// p5Experiment1: path.resolve(__dirname, 'src/p5-experiment-1/index.html'),
				// p5Experiment2: path.resolve(__dirname, 'src/p5-experiment-2/index.html'),
				// cocaCola: path.resolve(__dirname, 'src/cocaColaProject/index.html'),
			}
		}
	}
});
