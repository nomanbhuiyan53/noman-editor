import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import postcss from 'postcss';
import { defineConfig, type Plugin } from 'vite';

const externalPackages = [
  'react',
  'react-dom',
  'react/jsx-runtime',
  '@tiptap/core',
  '@tiptap/react',
  '@tiptap/pm',
  '@tiptap/starter-kit',
  '@tiptap/extension-underline',
  '@tiptap/extension-text-align',
  '@tiptap/extension-text-style',
  '@tiptap/extension-color',
  '@tiptap/extension-highlight',
  '@tiptap/extension-font-family',
  '@tiptap/extension-link',
  '@tiptap/extension-table',
  '@tiptap/extension-table-row',
  '@tiptap/extension-table-cell',
  '@tiptap/extension-table-header',
  '@tiptap/extension-task-list',
  '@tiptap/extension-task-item',
  '@tiptap/extension-subscript',
  '@tiptap/extension-superscript',
  '@tiptap/extension-placeholder',
  '@tiptap/extension-character-count',
  '@tiptap/extension-typography',
  '@tiptap/extension-code-block-lowlight',
  'lowlight',
  'dompurify',
  'turndown',
  'lucide-react',
];

const SCOPE_IS = ':is(.noman-editor-root,.noman-editor-portal)';
const SCOPE_WHERE = ':where(.noman-editor-root,.noman-editor-portal)';

/**
 * Post-processes the emitted `dist-lib/styles.css` so it works identically in:
 *  - Next.js / Vite apps running Tailwind CSS v3 (which crashes if any imported
 *    CSS contains `@layer utilities/base/components` without `@tailwind`)
 *  - Apps running Tailwind CSS v4
 *  - Plain CSS / Bootstrap / MUI apps without Tailwind
 *
 * It unwraps all `@layer` directives and scopes Tailwind v4 theme variables,
 * property fallbacks, and utilities strictly to `.noman-editor-root` and
 * `.noman-editor-portal` so editor styles never collide with the host app.
 */
function nomanEditorStandaloneCssPlugin(): Plugin {
  return {
    name: 'noman-editor-standalone-css',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || !file.fileName.endsWith('.css')) continue;
        const rawCss =
          typeof file.source === 'string'
            ? file.source
            : Buffer.from(file.source).toString('utf8');

        const root = postcss.parse(rawCss);

        root.walkAtRules('layer', (layer) => {
          const layerName = layer.params.trim();

          if (layerName === 'theme') {
            layer.walkRules((rule) => {
              rule.selectors = rule.selectors.map((sel) =>
                sel.trim() === ':root' || sel.trim() === ':host'
                  ? '.noman-editor-root,.noman-editor-portal'
                  : sel
              );
            });
          } else if (layerName === 'properties') {
            layer.walkRules((rule) => {
              rule.selector = `${SCOPE_WHERE},${SCOPE_WHERE} :where(*,::before,::after,::backdrop)`;
            });
          } else if (layerName === 'utilities') {
            layer.walkRules((rule) => {
              // Never rewrite @keyframes stops (from, to, 50%, etc.)
              if (rule.parent?.type === 'atrule' && rule.parent.name.includes('keyframes')) {
                return;
              }
              const scoped: string[] = [];
              for (const rawSel of rule.selectors) {
                const s = rawSel.trim();
                if (!s) continue;
                if (s.includes('.noman-editor-root') || s.includes('.noman-editor-portal')) {
                  scoped.push(s);
                } else if (s.startsWith('.')) {
                  // Match both the root/portal container itself and any descendant
                  scoped.push(`${SCOPE_IS}${s}`);
                  scoped.push(`${SCOPE_IS} ${s}`);
                } else {
                  scoped.push(`${SCOPE_IS} ${s}`);
                }
              }
              rule.selectors = scoped;
            });
          }

          // Unwrap the @layer block completely so zero @layer directives remain
          if (layer.nodes && layer.nodes.length > 0) {
            layer.replaceWith(...layer.nodes);
          } else {
            layer.remove();
          }
        });

        // Strip Tailwind v4 header comment to prevent host PostCSS heuristics
        root.walkComments((comment) => {
          if (comment.text.includes('tailwindcss')) {
            comment.remove();
          }
        });

        file.source = `/* noman-editor standalone scoped styles */\n${root.toString()}`;
      }
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [react(), tailwindcss(), nomanEditorStandaloneCssPlugin()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/components/editor/lib-entry.ts'),
      name: 'NomanEditor',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
      cssFileName: 'styles',
    },
    rollupOptions: {
      external: (id) =>
        externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`)),
    },
  },
});
