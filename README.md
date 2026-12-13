# noman-editor

A professional, all-tools-supported reusable React rich text editor powered by ProseMirror / Tiptap. Built to drop cleanly into any React, Next.js, or Vite project with full dynamic image manipulation, dual light/dark themes, and sanitized multi-format export.

---

## Features

- **Dynamic Image Engine**: Local file upload, drag-and-drop onto canvas, clipboard paste (`Ctrl/Cmd+V`), verified URL insertion, interactive corner/edge drag resizing with live dimension readouts, built-in HTML5 Canvas **Crop / Rotate / Flip Studio**, Left/Center/Right/Full-Bleed alignment, corner radius & frame toggles, editable figure captions, alt text & click-through links, fullscreen lightbox, and a pluggable `onImageUpload` hook for any cloud storage backend.
- **Complete Formatting & Typography**: Headings (`H1`–`H6`), font family, font size + stepper, line height, bold, italic, underline, strikethrough, inline code, subscript, superscript, text color, background highlights, clear formatting, alignment, and indentation.
- **Structured Blocks & Tables**: Visual 8×8 table grid picker with contextual table toolbar (insert/delete rows & columns, merge/split cells, header row toggle, cell fill colors), bullet/ordered/interactive task checklists, syntax-highlighted code blocks with language picker & copy button, callouts (`Info`, `Tip`, `Warning`, `Note`), collapsible toggle blocks, allowlisted YouTube/Vimeo video embeds, horizontal rules, print page breaks, special symbols, emoji picker, and date stamp.
- **Power-User Ergonomics**: Keyboard `/` Slash Command Palette, contextual Selection Bubble Menu, live Find & Replace (`Ctrl/Cmd+F`), fullscreen focus mode, live document outline extraction, and word/character/reading-time counters.
- **Safe Multi-Format Output**: Built-in `DOMPurify` HTML sanitization, GitHub-Flavored Markdown conversion (`htmlToMarkdown`), ProseMirror JSON AST, and clean `@media print` / PDF styles.

---

## Installation

### Option 1: Install from npm (after publishing)

```bash
npm install noman-editor
```

Or with pnpm / yarn / bun:

```bash
pnpm add noman-editor
# or
yarn add noman-editor
# or
bun add noman-editor
```

### Option 2: Install Directly from GitHub (Works Immediately After Pushing to GitHub)

Because pre-built ESM, CJS, `.d.ts` types, and `styles.css` live in `dist-lib/`, you can install `noman-editor` directly from your GitHub repository in any project even before publishing to npm:

```bash
npm install github:YOUR_GITHUB_USERNAME/noman-editor
```

> **Stylesheet Note**: Import `noman-editor/styles.css` once in your application entry file so document typography, syntax highlighting, dynamic figure alignment, and print/PDF styles work cleanly.

---

## Quick Start

```tsx
import { useRef, useState } from 'react';
import {
  ProRichTextEditor,
  sanitizeHtml,
  type ProRichTextEditorHandle,
} from 'noman-editor';
import 'noman-editor/styles.css';

export function ArticleComposer() {
  const editorRef = useRef<ProRichTextEditorHandle>(null);
  const [html, setHtml] = useState('<h1>Hello noman-editor</h1><p>Start writing...</p>');
  const [markdown, setMarkdown] = useState('');

  return (
    <div className="mx-auto max-w-4xl p-6">
      <ProRichTextEditor
        ref={editorRef}
        initialContent={html}
        toolbarMode="full"
        onChange={setHtml}
        onChangeMarkdown={setMarkdown}
      />
    </div>
  );
}
```

### Next.js App Router (`'use client'`)

```tsx
'use client';

import { ProRichTextEditor } from 'noman-editor';
import 'noman-editor/styles.css';

export default function PostEditor({ initialHtml }: { initialHtml: string }) {
  return (
    <ProRichTextEditor
      initialContent={initialHtml}
      onChange={(html) => {
        // Save to your API or form state
      }}
    />
  );
}
```

---

## Wiring Custom Dynamic Image Uploads

By default, dropped, pasted, uploaded, or cropped images are converted to local Data URLs so the editor works with zero backend configuration. In production, pass an `onImageUpload` handler—every upload, drag-drop, clipboard paste, image replacement, and cropped canvas export automatically routes through this function.

### Example 1: Custom Backend / FormData API

```tsx
async function handleImageUpload(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/uploads/image', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Image upload failed');
  }

  const data = await response.json();
  return data.url;
}

<ProRichTextEditor onImageUpload={handleImageUpload} />;
```

### Example 2: Cloudinary Direct Upload

```tsx
async function uploadToCloudinary(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', 'YOUR_UNSIGNED_PRESET');

  const res = await fetch(
    'https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload',
    { method: 'POST', body: form }
  );

  if (!res.ok) throw new Error('Cloudinary upload failed');
  const data = await res.json();
  return data.secure_url;
}
```

---

## Safe Rendering in Public Pages

Render stored HTML safely using `sanitizeHtml` and the `sk-prose` class so figures, tables, callouts, and code blocks match the editor output:

```tsx
import { sanitizeHtml } from 'noman-editor';
import 'noman-editor/styles.css';

export function PublishedArticle({ html }: { html: string }) {
  return (
    <article
      className="sk-prose"
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}
```

---

## Component Props Reference

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `initialContent` | `string` | `""` | Initial HTML content loaded on mount. |
| `onChange` | `(html: string) => void` | — | Fires whenever document HTML changes. |
| `onChangeMarkdown` | `(md: string) => void` | — | Fires with GitHub-Flavored Markdown output. |
| `onChangeJSON` | `(json: JSONContent) => void` | — | Fires with ProseMirror structured JSON AST. |
| `onStatsChange` | `(stats: DocumentStats) => void` | — | Fires with live word, character, reading time, and image counts. |
| `onOutlineChange` | `(outline: DocumentOutlineItem[]) => void` | — | Fires with live `H1`–`H6` heading positions for Table of Contents navigation. |
| `onImageUpload` | `(file: File) => Promise<string>` | Local DataURL | Async upload hook invoked for uploads, drag-drop, paste, replace, and cropped exports. |
| `sampleGallery` | `SampleImageAsset[]` | `[]` | Optional gallery items shown inside the image insertion modal. |
| `toolbarMode` | `'full' \| 'compact' \| 'minimal'` | `'full'` | Controls toolbar density. |
| `readOnly` | `boolean` | `false` | Disables editing and hides the toolbar. |
| `placeholder` | `string` | Default prompt | Placeholder text shown on an empty canvas. |
| `maxCharacters` | `number` | `0` (unlimited) | Enforces a maximum character count with a progress indicator. |
| `enableSlashCommands` | `boolean` | `true` | Enables typing `/` to insert blocks from the keyboard. |
| `enableBubbleMenu` | `boolean` | `true` | Enables the floating inline formatting bar on text selection. |
| `enabledTools` | `Partial<EnabledToolsConfig>` | All enabled | Granular toggle map for individual toolbar groups (`images`, `tables`, `colors`, `codeBlocks`, `embeds`, `symbolsAndEmoji`, `findAndReplace`, `fullscreen`, etc.). |
| `minHeight` | `string` | `'540px'` | Minimum height of the editable canvas. |
| `onNotify` | `(msg: string, tone?) => void` | — | Optional callback for user feedback toasts. |

### Imperative Ref API (`ProRichTextEditorHandle`)

- `editorRef.current?.getHTML()` — Current HTML string
- `editorRef.current?.getSanitizedHTML()` — `DOMPurify`-sanitized HTML string
- `editorRef.current?.getMarkdown()` — GitHub-Flavored Markdown string
- `editorRef.current?.getJSON()` — Structured ProseMirror JSON AST
- `editorRef.current?.setContent(html)` — Replace editor document content
- `editorRef.current?.insertImage({ src, alt, caption, width, align })` — Insert a dynamic image at the cursor
- `editorRef.current?.scrollToPos(pos)` — Scroll to a heading position from `onOutlineChange`
- `editorRef.current?.focus()` / `editorRef.current?.clear()`

---

## Dark Mode Support

`noman-editor` switches automatically to dark mode when the `.dark` class is present on `<html>` (or any parent container):

```ts
document.documentElement.classList.add('dark');    // Dark mode
document.documentElement.classList.remove('dark'); // Light mode
```

---

## Uploading to GitHub & Publishing to npm

### Step 1: Upload to Your GitHub Account

**Fastest Way (Built into AI Studio):**
1. Click the **Save to GitHub** button in the top-right AI Studio toolbar.
2. Name the repository `noman-editor` and confirm.
3. Once pushed, you can immediately install it in any project with:
   ```bash
   npm install github:YOUR_GITHUB_USERNAME/noman-editor
   ```

**Or Push Manually via Terminal:**
```bash
git init
git add .
git commit -m "Initial release of noman-editor v1.0.0"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/noman-editor.git
git push -u origin main
```

### Step 2: Publish `noman-editor` to npm

**Manual Publish from Your Local Machine:**
```bash
npm login
npm run build:lib
npm publish --access public
```

**Automatic Publish via GitHub Actions (Pre-Configured):**
This repository already includes `.github/workflows/publish.yml`:
1. Create an npm Access Token (Automation/Granular token with Publish permission) on [npmjs.com](https://www.npmjs.com).
2. In your GitHub repo, go to **Settings → Secrets and variables → Actions** and add a secret named `NPM_TOKEN`.
3. Create a new **GitHub Release** (e.g., tag `v1.0.0`) — GitHub Actions will automatically lint, build `dist-lib/`, and publish `noman-editor` to npm!

### Step 3: Releasing Updates

```bash
npm version patch   # 1.0.0 -> 1.0.1 (or use minor / major)
npm run build:lib
git push origin main --follow-tags
npm publish --access public
```

---

## Development Scripts

```bash
npm run dev        # Start the live playground & demo app on port 3000
npm run build      # Build the playground web app
npm run build:lib  # Build ESM, CJS, TypeScript declarations, and styles.css into dist-lib/
npm run lint       # Run TypeScript type checking
```

## License

MIT © Noman Bhuyan
