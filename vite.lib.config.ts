import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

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

export default defineConfig({
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'copy-editor-styles',
      closeBundle() {
        const outDir = path.resolve(import.meta.dirname, 'dist-lib');
        const srcCss = path.resolve(
          import.meta.dirname,
          'src/components/editor/styles.css'
        );
        if (fs.existsSync(outDir) && fs.existsSync(srcCss)) {
          fs.copyFileSync(srcCss, path.resolve(outDir, 'styles.css'));
        }
      },
    },
  ],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/components/editor/index.ts'),
      name: 'ScribeKitEditor',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rollupOptions: {
      external: (id) =>
        externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`)),
    },
  },
});
