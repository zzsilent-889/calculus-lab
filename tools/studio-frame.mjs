import fs from 'node:fs';
import path from 'node:path';
import { Script } from 'node:vm';

/**
 * The studio widgets originated in a single-page distribution. Their runtime
 * and application scripts share one lexical scope. Join them in their original
 * order and compile the result as text for a self-contained srcdoc document.
 */
export function studioFrame(root) {
  return {
    name: 'studio-frame',
    setup(build) {
      build.onResolve({ filter: /^studio:frame$/ }, () => ({
        namespace: 'studio',
        path: 'frame',
      }));
      build.onLoad({ filter: /^frame$/, namespace: 'studio' }, () => {
        const watchFiles = [];
        const read = (name) => {
          const file = path.join(root, name);
          watchFiles.push(file);
          return fs.readFileSync(file, 'utf8');
        };
        const styles = ['vendor/studio/fonts.css', 'src/studio/controls.css'].map(read).join('\n');
        const source = [
          'vendor/studio/ui-runtime.min.js',
          'src/studio/models.js',
          'vendor/studio/math-runtime.min.js',
          'src/studio/views.js',
        ].map(read).join('\n');
        const script = '"use strict";\n(() => {\n' + source + '\n})();';
        new Script(script, { filename: 'studio.js' });
        const contents = [
          '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
          '<meta name="viewport" content="width=device-width,initial-scale=1">',
          '<style>', styles, '/* style overrides */</style></head>',
          '<body><div id="root"></div><script>/* initial view */',
          script.replace(/<\/script/gi, '<\\/script'),
          '</script></body></html>',
        ].join('\n');
        return { contents, loader: 'text', watchFiles };
      });
    },
  };
}
