/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { JSONContent } from '@tiptap/react';
import {
  Sun,
  Moon,
  PanelLeft,
  SlidersHorizontal,
  Download,
  Printer,
  Copy,
  FileCode2,
  FileText,
  Braces,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_ENABLED_TOOLS,
  ProRichTextEditor,
  formatHtml,
  htmlToMarkdown,
  type DocumentOutlineItem,
  type ProRichTextEditorHandle,
  type SampleImageAsset,
  type ThemeMode,
} from './components/editor';
import {
  OutlineRail,
  PropsConfiguratorRail,
  type PlaygroundConfig,
} from './components/playground/PlaygroundRails';
import {
  IntegrateView,
  LivePreviewView,
  OutputInspectorView,
} from './components/playground/OutputViews';
import { DOCUMENT_PRESETS, SAMPLE_IMAGE_GALLERY } from './data/presets';

type ActiveView = 'editor' | 'preview' | 'output' | 'integrate';

const STORAGE_KEYS = {
  html: 'scribekit:draft:html',
  theme: 'scribekit:theme',
  preset: 'scribekit:preset',
};

const DEFAULT_CONFIG: PlaygroundConfig = {
  toolbarMode: 'full',
  readOnly: false,
  enableSlashCommands: true,
  enableBubbleMenu: true,
  maxCharacters: 0,
  placeholder: 'Write something extraordinary, or type "/" for commands...',
  uploadLatencyMs: 0,
  enabledTools: { ...DEFAULT_ENABLED_TOOLS },
};

interface ToastItem {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
}

export default function App() {
  const editorRef = useRef<ProRichTextEditorHandle | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'light';
  });

  const [activeView, setActiveView] = useState<ActiveView>('editor');
  const [activePreset, setActivePreset] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.preset) || 'editorial';
    } catch {
      return 'editorial';
    }
  });

  const [initialHtml] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.html);
      if (saved && saved.trim()) return saved;
    } catch {
      // Ignore storage access errors
    }
    return DOCUMENT_PRESETS[0].html;
  });

  const [html, setHtml] = useState<string>(initialHtml);
  const [markdown, setMarkdown] = useState<string>(() => htmlToMarkdown(initialHtml));
  const [json, setJson] = useState<JSONContent>({ type: 'doc', content: [] });
  const [outline, setOutline] = useState<DocumentOutlineItem[]>([]);
  const [config, setConfig] = useState<PlaygroundConfig>(DEFAULT_CONFIG);

  const [showOutline, setShowOutline] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Apply dual-theme class to root <html> element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Persist draft HTML automatically
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.html, html);
      } catch {
        // Ignore quota exceeded on huge base64 images
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [html]);

  // Close export dropdown on outside click
  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const notify = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    []
  );

  // Pluggable image upload handler (supports instant local or simulated async cloud latency)
  const handleImageUpload = useCallback(
    async (file: File): Promise<string> => {
      if (config.uploadLatencyMs > 0) {
        await new Promise((r) => setTimeout(r, config.uploadLatencyMs));
      }
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
    },
    [config.uploadLatencyMs]
  );

  const handleLoadPreset = (presetId: string) => {
    const preset = DOCUMENT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    try {
      localStorage.setItem(STORAGE_KEYS.preset, presetId);
    } catch {
      // Ignore
    }
    editorRef.current?.setContent(preset.html);
    setHtml(preset.html);
    setMarkdown(htmlToMarkdown(preset.html));
    notify(`Loaded "${preset.label}" template`, 'info');
  };

  const handleCopy = useCallback(
    async (content: string, label: string) => {
      try {
        await navigator.clipboard.writeText(content);
        notify(`Copied ${label} to clipboard`, 'success');
      } catch {
        notify(`Unable to access clipboard`, 'error');
      }
    },
    [notify]
  );

  const handleDownload = useCallback(
    (content: string, filename: string, mime: string) => {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify(`Downloaded ${filename}`, 'success');
    },
    [notify]
  );

  const handlePrintPdf = useCallback(() => {
    setShowExportMenu(false);
    if (activeView !== 'preview') {
      setActiveView('preview');
      window.setTimeout(() => window.print(), 220);
    } else {
      window.print();
    }
  }, [activeView]);

  const handleQuickInsertImage = (asset: SampleImageAsset) => {
    if (activeView !== 'editor') {
      setActiveView('editor');
    }
    window.setTimeout(() => {
      editorRef.current?.insertImage({
        src: asset.src,
        alt: asset.alt,
        title: asset.title,
        caption: asset.caption,
        width: '80%',
        align: 'center',
      });
      notify(`Inserted "${asset.title}"`, 'success');
    }, 40);
  };

  const handleImportHtml = (cleanHtml: string) => {
    editorRef.current?.setContent(cleanHtml);
    setHtml(cleanHtml);
    setMarkdown(htmlToMarkdown(cleanHtml));
    setActiveView('editor');
    notify('Sanitized HTML loaded into editor', 'success');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#111827] dark:bg-[#0B0F17] dark:text-[#F3F4F6]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#121723]/95">
        <div className="mx-auto flex h-14 max-w-[1480px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#editor"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('editor');
            }}
            className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            ScribeKit
          </a>

          {/* Zone 2: 4 Clean Single-Line Text Nav Links */}
          <nav
            aria-label="Workspace views"
            className="flex items-center gap-6 overflow-x-auto text-sm font-medium"
          >
            {(
              [
                { id: 'editor', label: 'Editor' },
                { id: 'preview', label: 'Preview' },
                { id: 'output', label: 'Output' },
                { id: 'integrate', label: 'Integrate' },
              ] as const
            ).map((nav) => {
              const active = activeView === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveView(nav.id)}
                  className={`relative py-4 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-slate-950 dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {nav.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action Button (Export Menu) */}
          <div ref={exportMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowExportMenu((v) => !v)}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </button>

            {showExportMenu && (
              <div className="absolute top-11 right-0 z-50 w-56 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-[#F7F8FA] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5 text-slate-500" />
                  Print / Save as PDF
                </button>
                <div className="my-1 border-t border-[#E4E7EC] dark:border-[#232B3D]" />
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(formatHtml(html), 'scribekit-document.html', 'text/html;charset=utf-8');
                    setShowExportMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-[#F7F8FA] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-slate-500" />
                  Download HTML (.html)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(markdown, 'scribekit-document.md', 'text/markdown;charset=utf-8');
                    setShowExportMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-[#F7F8FA] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-500" />
                  Download Markdown (.md)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(
                      JSON.stringify(json, null, 2),
                      'scribekit-document.json',
                      'application/json;charset=utf-8'
                    );
                    setShowExportMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-[#F7F8FA] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Braces className="h-3.5 w-3.5 text-slate-500" />
                  Download JSON AST (.json)
                </button>
                <div className="my-1 border-t border-[#E4E7EC] dark:border-[#232B3D]" />
                <button
                  type="button"
                  onClick={() => {
                    handleCopy(formatHtml(html), 'Clean HTML');
                    setShowExportMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-[#F7F8FA] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                  Copy Clean HTML
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleCopy(markdown, 'Markdown');
                    setShowExportMenu(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-[#F7F8FA] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                  Copy Markdown
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Workspace Utility Strip (Presets · Theme Switch · Panel Toggles) */}
      <div className="no-print border-b border-[#E4E7EC] bg-[#F7F8FA] dark:border-[#232B3D] dark:bg-[#0B0F17]">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Document Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Template
            </span>
            <div className="flex items-center gap-1 rounded-lg bg-[#E9EDF3] p-0.5 dark:bg-[#171E2E]">
              {DOCUMENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    activePreset === preset.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleLoadPreset(activePreset)}
              title="Reset current template"
              className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Right Controls: Rail Toggles & Theme Switcher */}
          <div className="flex items-center gap-2">
            {activeView === 'editor' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowOutline((v) => !v)}
                  className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    showOutline
                      ? 'border-[#CBD2DF] bg-white text-slate-900 dark:border-[#33415C] dark:bg-[#171E2E] dark:text-white'
                      : 'border-transparent text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <PanelLeft className="h-3.5 w-3.5" />
                  Outline
                </button>
                <button
                  type="button"
                  onClick={() => setShowInspector((v) => !v)}
                  className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    showInspector
                      ? 'border-[#CBD2DF] bg-white text-slate-900 dark:border-[#33415C] dark:bg-[#171E2E] dark:text-white'
                      : 'border-transparent text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Props
                </button>
              </>
            )}

            {/* Crisp Light / Dark Switcher */}
            <div
              className="flex items-center gap-0.5 rounded-lg border border-[#E4E7EC] bg-white p-0.5 dark:border-[#232B3D] dark:bg-[#121723]"
              role="group"
              aria-label="Color theme"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  theme === 'light'
                    ? 'bg-[#F1F3F7] text-slate-900'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  theme === 'dark'
                    ? 'bg-[#232B3D] text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Viewport */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 sm:px-6">
        {/* Keep Editor mounted so undo history & cursor stay intact across tabs */}
        <div className={activeView === 'editor' ? 'flex flex-col gap-5 lg:flex-row lg:items-start' : 'hidden'}>
          {showOutline && (
            <OutlineRail
              outline={outline}
              sampleGallery={SAMPLE_IMAGE_GALLERY}
              onJumpToHeading={(pos) => editorRef.current?.scrollToPos(pos)}
              onQuickInsertImage={handleQuickInsertImage}
            />
          )}

          <div className="min-w-0 flex-1">
            <ProRichTextEditor
              ref={editorRef}
              initialContent={initialHtml}
              sampleGallery={SAMPLE_IMAGE_GALLERY}
              toolbarMode={config.toolbarMode}
              readOnly={config.readOnly}
              placeholder={config.placeholder}
              maxCharacters={config.maxCharacters}
              enableSlashCommands={config.enableSlashCommands}
              enableBubbleMenu={config.enableBubbleMenu}
              enabledTools={config.enabledTools}
              onImageUpload={handleImageUpload}
              onChange={setHtml}
              onChangeMarkdown={setMarkdown}
              onChangeJSON={setJson}
              onOutlineChange={setOutline}
              onNotify={notify}
              minHeight="640px"
            />
          </div>

          {showInspector && (
            <PropsConfiguratorRail
              config={config}
              onChange={setConfig}
              onResetProps={() => {
                setConfig(DEFAULT_CONFIG);
                notify('Playground props reset to defaults', 'info');
              }}
            />
          )}
        </div>

        {activeView === 'preview' && (
          <LivePreviewView html={html} onPrint={handlePrintPdf} />
        )}

        {activeView === 'output' && (
          <OutputInspectorView
            html={html}
            markdown={markdown}
            json={json}
            onImportHtml={handleImportHtml}
            onCopy={handleCopy}
            onDownload={handleDownload}
          />
        )}

        {activeView === 'integrate' && (
          <IntegrateView config={config} onCopy={handleCopy} />
        )}
      </main>

      {/* Subtle Toast Notifications */}
      {toasts.length > 0 && (
        <div className="no-print pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg backdrop-blur-xs ${
                toast.tone === 'error'
                  ? 'border-red-500/30 bg-red-950/90 text-red-100'
                  : toast.tone === 'success'
                    ? 'border-emerald-500/30 bg-slate-900/92 text-white dark:bg-slate-800/95'
                    : 'border-[#232B3D] bg-slate-900/92 text-white dark:bg-slate-800/95'
              }`}
            >
              {toast.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
