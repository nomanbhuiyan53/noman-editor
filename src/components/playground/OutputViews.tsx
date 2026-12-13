import React, { useMemo, useState } from 'react';
import type { JSONContent } from '@tiptap/react';
import {
  Copy,
  Check,
  Download,
  Printer,
  Monitor,
  Tablet,
  Smartphone,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_ENABLED_TOOLS,
  formatHtml,
  sanitizeHtml,
} from '../editor';
import type { PlaygroundConfig } from './PlaygroundRails';

/* ==========================================================================
   1. Live Sanitized Preview View (with Desktop / Tablet / Mobile & Print/PDF)
   ========================================================================== */

interface LivePreviewViewProps {
  html: string;
  onPrint: () => void;
}

export const LivePreviewView: React.FC<LivePreviewViewProps> = ({ html, onPrint }) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const safeHtml = useMemo(() => sanitizeHtml(html), [html]);

  const widthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[740px]'
        : 'max-w-4xl';

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white px-4 py-2.5 dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Sanitized Live Render
          </span>
          <span aria-hidden="true">·</span>
          <span>Exact output rendered safely in a host application</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#F1F3F7] p-1 dark:bg-[#171E2E]">
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setViewport(vp.id)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    viewport === vp.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {vp.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onPrint}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      <article
        className={`print-only-container mx-auto w-full rounded-xl border border-[#E4E7EC] bg-white px-7 py-9 transition-all sm:px-12 sm:py-11 dark:border-[#232B3D] dark:bg-[#121723] ${widthClass}`}
      >
        {/* safeHtml is sanitized through DOMPurify with strict tag/attribute/URI allowlists */}
        <div
          className="sk-prose"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      </article>
    </div>
  );
};

/* ==========================================================================
   2. Multi-Format Output Inspector (HTML, Markdown, JSON + Raw HTML Import)
   ========================================================================== */

interface OutputInspectorViewProps {
  html: string;
  markdown: string;
  json: JSONContent;
  onImportHtml: (rawHtml: string) => void;
  onCopy: (content: string, label: string) => void;
  onDownload: (content: string, filename: string, mime: string) => void;
}

export const OutputInspectorView: React.FC<OutputInspectorViewProps> = ({
  html,
  markdown,
  json,
  onImportHtml,
  onCopy,
  onDownload,
}) => {
  const [format, setFormat] = useState<'html' | 'markdown' | 'json'>('html');
  const [showImport, setShowImport] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const formattedHtml = useMemo(() => formatHtml(html), [html]);
  const formattedJson = useMemo(() => JSON.stringify(json, null, 2), [json]);

  const activeContent =
    format === 'html'
      ? formattedHtml
      : format === 'markdown'
        ? markdown
        : formattedJson;

  const activeMeta =
    format === 'html'
      ? { ext: 'html', mime: 'text/html;charset=utf-8', label: 'HTML' }
      : format === 'markdown'
        ? { ext: 'md', mime: 'text/markdown;charset=utf-8', label: 'Markdown' }
        : { ext: 'json', mime: 'application/json;charset=utf-8', label: 'JSON' };

  const lineCount = activeContent ? activeContent.split('\n').length : 0;
  const byteSize = new Blob([activeContent]).size;

  const triggerCopy = () => {
    onCopy(activeContent, activeMeta.label);
    setCopiedKey(format);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white px-4 py-2.5 dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="flex items-center gap-1 rounded-lg bg-[#F1F3F7] p-1 dark:bg-[#171E2E]">
          {(
            [
              { id: 'html', label: 'HTML Source' },
              { id: 'markdown', label: 'Markdown (GFM)' },
              { id: 'json', label: 'ProseMirror JSON' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFormat(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                format === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {lineCount.toLocaleString()} lines · {(byteSize / 1024).toFixed(1)} KB
          </span>

          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Import HTML
          </button>

          <button
            type="button"
            onClick={triggerCopy}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {copiedKey === format ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            Copy {activeMeta.label}
          </button>

          <button
            type="button"
            onClick={() =>
              onDownload(activeContent, `scribekit-document.${activeMeta.ext}`, activeMeta.mime)
            }
            className="flex h-8 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download .{activeMeta.ext}
          </button>
        </div>
      </div>

      {showImport && (
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#232B3D] dark:bg-[#121723]">
          <p className="mb-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
            Paste HTML to sanitize and load into the editor
          </p>
          <textarea
            rows={5}
            value={importDraft}
            onChange={(e) => setImportDraft(e.target.value)}
            placeholder="<h2>Imported Section</h2><p>Paste any HTML content here...</p>"
            className="w-full rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] p-3 font-mono text-xs text-slate-800 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
          />
          <div className="mt-2.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowImport(false)}
              className="h-8 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium text-slate-600 dark:border-[#232B3D] dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!importDraft.trim()}
              onClick={() => {
                onImportHtml(sanitizeHtml(importDraft));
                setImportDraft('');
                setShowImport(false);
              }}
              className="h-8 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Sanitize &amp; Load
            </button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#232B3D] bg-[#0F141F]">
        <pre className="max-h-[68vh] overflow-auto p-5 font-mono text-xs leading-relaxed text-[#E6EDF3]">
          <code>{activeContent || '// Document is currently empty'}</code>
        </pre>
      </div>
    </div>
  );
};

/* ==========================================================================
   3. Reusable Component Integration Guide & Dynamic Code Generator
   ========================================================================== */

interface IntegrateViewProps {
  config: PlaygroundConfig;
  onCopy: (content: string, label: string) => void;
}

const API_PROPS_TABLE = [
  { name: 'initialContent', type: 'string', defaultVal: '""', desc: 'Initial HTML loaded into the editor canvas.' },
  { name: 'onChange', type: '(html: string) => void', defaultVal: '—', desc: 'Fires with updated HTML on every document change.' },
  { name: 'onChangeMarkdown', type: '(md: string) => void', defaultVal: '—', desc: 'Fires with GitHub-Flavored Markdown output.' },
  { name: 'onChangeJSON', type: '(json: JSONContent) => void', defaultVal: '—', desc: 'Fires with structured ProseMirror AST JSON.' },
  { name: 'onImageUpload', type: '(file: File) => Promise<string>', defaultVal: 'Local DataURL', desc: 'Pluggable uploader for S3, Cloudinary, Firebase, or REST APIs.' },
  { name: 'toolbarMode', type: '"full" | "compact" | "minimal"', defaultVal: '"full"', desc: 'Controls ribbon toolbar density across project contexts.' },
  { name: 'readOnly', type: 'boolean', defaultVal: 'false', desc: 'Locks editing and switches canvas to clean reading mode.' },
  { name: 'maxCharacters', type: 'number', defaultVal: '0', desc: 'Enforces an optional character limit with progress indicator.' },
  { name: 'enableSlashCommands', type: 'boolean', defaultVal: 'true', desc: 'Enables the keyboard-navigable "/" insert menu.' },
  { name: 'enableBubbleMenu', type: 'boolean', defaultVal: 'true', desc: 'Enables floating inline formatting toolbar on selection.' },
  { name: 'enabledTools', type: 'Partial<EnabledToolsConfig>', defaultVal: 'All true', desc: 'Fine-grained toggle map for every toolbar group.' },
  { name: 'ref', type: 'Ref<ProRichTextEditorHandle>', defaultVal: '—', desc: 'Imperative methods: getHTML, getSanitizedHTML, getMarkdown, getJSON, setContent, clear, focus, insertImage.' },
];

export const IntegrateView: React.FC<IntegrateViewProps> = ({ config, onCopy }) => {
  const [copied, setCopied] = useState(false);

  const snippet = useMemo(() => {
    const disabledTools = Object.entries(config.enabledTools).filter(
      ([k, v]) => v !== DEFAULT_ENABLED_TOOLS[k as keyof typeof DEFAULT_ENABLED_TOOLS]
    );

    const propLines: string[] = [
      `      ref={editorRef}`,
      `      initialContent={content}`,
      `      toolbarMode="${config.toolbarMode}"`,
    ];

    if (config.readOnly) propLines.push(`      readOnly`);
    if (!config.enableSlashCommands) propLines.push(`      enableSlashCommands={false}`);
    if (!config.enableBubbleMenu) propLines.push(`      enableBubbleMenu={false}`);
    if (config.maxCharacters > 0) propLines.push(`      maxCharacters={${config.maxCharacters}}`);
    if (config.placeholder !== 'Write something extraordinary, or type "/" for commands...') {
      propLines.push(`      placeholder=${JSON.stringify(config.placeholder)}`);
    }
    if (disabledTools.length > 0) {
      const obj = disabledTools.map(([k, v]) => `${k}: ${v}`).join(', ');
      propLines.push(`      enabledTools={{ ${obj} }}`);
    }

    propLines.push(
      `      onImageUpload={handleImageUpload}`,
      `      onChange={(html) => setHtml(html)}`,
      `      onChangeMarkdown={(md) => setMarkdown(md)}`,
      `      onChangeJSON={(ast) => setJson(ast)}`
    );

    return `import { useRef, useState } from 'react';
import {
  ProRichTextEditor,
  sanitizeHtml,
  type ProRichTextEditorHandle,
} from 'noman-editor';
import 'noman-editor/styles.css';

export function MyProjectEditor() {
  const editorRef = useRef<ProRichTextEditorHandle>(null);
  const [content] = useState('<p>Start writing...</p>');
  const [html, setHtml] = useState('');
  const [markdown, setMarkdown] = useState('');
  const [json, setJson] = useState<unknown>(null);

  // Plug in S3, Cloudinary, Firebase Storage, or your own backend API
  async function handleImageUpload(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/uploads/image', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.url;
  }

  return (
    <ProRichTextEditor
${propLines.join('\n')}
    />
  );
}`;
  }, [config]);

  const installCmd = `# Install from npm (after publishing)
npm install noman-editor

# Or install directly from your GitHub repo right away
npm install github:YOUR_GITHUB_USERNAME/noman-editor`;
  const publishCmds = `# 1. Push to GitHub (or use AI Studio's "Save to GitHub" button)
git init && git add . && git commit -m "Release noman-editor v1.0.0"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/noman-editor.git
git push -u origin main

# 2. Publish to npm
npm login && npm run build:lib && npm publish --access public`;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* npm & GitHub Install / Publish Guide */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]">
          <div className="flex items-center justify-between gap-3 border-b border-[#E4E7EC] px-5 py-3 dark:border-[#232B3D]">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Install noman-editor
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Use from npm or install straight from your GitHub repo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCopy(installCmd, 'Install commands')}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </button>
          </div>
          <pre className="overflow-x-auto bg-[#0F141F] p-4 font-mono text-xs leading-relaxed text-[#E6EDF3]">
            <code>{installCmd}</code>
          </pre>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]">
          <div className="flex items-center justify-between gap-3 border-b border-[#E4E7EC] px-5 py-3 dark:border-[#232B3D]">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Push to GitHub &amp; Publish
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes auto-publish GitHub Action in .github/workflows/publish.yml.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCopy(publishCmds, 'GitHub & npm commands')}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </button>
          </div>
          <pre className="overflow-x-auto bg-[#0F141F] p-4 font-mono text-xs leading-relaxed text-[#E6EDF3]">
            <code>{publishCmds}</code>
          </pre>
        </section>
      </div>

      {/* Live Generated Drop-In Snippet */}
      <section className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] px-5 py-3.5 dark:border-[#232B3D]">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Drop-In Component Usage
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically reflects your live playground prop settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onCopy(snippet, 'React integration snippet');
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Snippet' : 'Copy JSX Snippet'}
          </button>
        </div>

        <pre className="overflow-x-auto bg-[#0F141F] p-5 font-mono text-xs leading-relaxed text-[#E6EDF3]">
          <code>{snippet}</code>
        </pre>
      </section>

      {/* Clean Props API Reference Table */}
      <section className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]">
        <div className="border-b border-[#E4E7EC] px-5 py-3.5 dark:border-[#232B3D]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Component Props &amp; Imperative API
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E7EC] bg-[#F7F8FA] text-slate-600 dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-400">
                <th className="px-5 py-2.5 font-semibold">Prop</th>
                <th className="px-5 py-2.5 font-semibold">Type</th>
                <th className="px-5 py-2.5 font-semibold">Default</th>
                <th className="px-5 py-2.5 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#232B3D]">
              {API_PROPS_TABLE.map((row) => (
                <tr key={row.name} className="hover:bg-[#F7F8FA]/60 dark:hover:bg-[#171E2E]/60">
                  <td className="px-5 py-2.5 font-mono font-medium text-[#2563EB] dark:text-blue-400 whitespace-nowrap">
                    {row.name}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    {row.type}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {row.defaultVal}
                  </td>
                  <td className="px-5 py-2.5 text-slate-600 dark:text-slate-300">
                    {row.desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
