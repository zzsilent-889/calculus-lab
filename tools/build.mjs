// 构建脚本：把 src/ 打包为单个经典脚本 dist/app.js（IIFE），
// 这样 index.html 既可以通过本地服务器访问，也可以直接双击用 file:// 打开。
// 同时把 KaTeX 的 CSS/JS/字体复制到 vendor/，保证完全离线可用。
import * as esbuild from 'esbuild';
import {studioFrame} from './studio-frame.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dev = process.argv.includes('--dev');

await esbuild.build({
  entryPoints: [path.join(root, 'src/main.js')],
  bundle: true,
  loader: { '.css': 'text' },
  plugins: [studioFrame(root)],
  format: 'iife',
  target: ['es2020'],
  minify: !dev,
  sourcemap: dev ? 'inline' : false,
  outfile: path.join(root, 'dist/app.js'),
  logLevel: 'info',
  legalComments: 'none',
});

// KaTeX 本地化
const kd = path.join(root, 'node_modules/katex/dist');
const vd = path.join(root, 'vendor/katex');
fs.mkdirSync(vd, { recursive: true });
fs.copyFileSync(path.join(kd, 'katex.min.css'), path.join(vd, 'katex.min.css'));
fs.copyFileSync(path.join(kd, 'katex.min.js'), path.join(vd, 'katex.min.js'));
fs.cpSync(path.join(kd, 'fonts'), path.join(vd, 'fonts'), { recursive: true });

const kb = fs.statSync(path.join(vd, 'katex.min.js')).size;
const ab = fs.statSync(path.join(root, 'dist/app.js')).size;
console.log(`✓ 构建完成  app.js ${(ab / 1024).toFixed(0)} KB, katex ${(kb / 1024).toFixed(0)} KB`);
