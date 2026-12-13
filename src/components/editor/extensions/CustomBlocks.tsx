import React, { useState } from 'react';
import { Extension, Node, mergeAttributes } from '@tiptap/core';
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from '@tiptap/react';
import { TableCell, TableHeader } from '@tiptap/extension-table';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import {
  Info,
  Lightbulb,
  AlertTriangle,
  StickyNote,
  ChevronRight,
  ChevronDown,
  Trash2,
} from 'lucide-react';
import type { CalloutVariant } from '../types';
import { parseSafeVideoEmbedUrl } from '../utils/sanitize';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (variant?: CalloutVariant) => ReturnType;
      toggleCallout: (variant?: CalloutVariant) => ReturnType;
    };
    toggleBlock: {
      insertToggleBlock: (title?: string) => ReturnType;
    };
    videoEmbed: {
      insertVideoEmbed: (url: string) => ReturnType;
    };
    pageBreak: {
      insertPageBreak: () => ReturnType;
    };
    indent: {
      indent: () => ReturnType;
      outdent: () => ReturnType;
    };
    searchAndReplace: {
      setSearchTerm: (searchTerm: string) => ReturnType;
      setReplaceTerm: (replaceTerm: string) => ReturnType;
      setCaseSensitive: (caseSensitive: boolean) => ReturnType;
      nextSearchResult: () => ReturnType;
      prevSearchResult: () => ReturnType;
      replaceCurrent: () => ReturnType;
      replaceAll: () => ReturnType;
      clearSearch: () => ReturnType;
    };
  }
}

/* ==========================================================================
   1. Callout / Admonition Block (Hairline Border, Subtle Surface Tint)
   ========================================================================== */

const CALLOUT_META: Record<
  CalloutVariant,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  info: { label: 'Info', icon: Info, color: 'text-blue-600 dark:text-blue-400' },
  tip: { label: 'Tip', icon: Lightbulb, color: 'text-emerald-600 dark:text-emerald-400' },
  warning: { label: 'Warning', icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400' },
  note: { label: 'Note', icon: StickyNote, color: 'text-slate-600 dark:text-slate-300' },
};

const CalloutNodeView: React.FC<NodeViewProps> = ({ node, updateAttributes, editor, deleteNode }) => {
  const variant = (node.attrs.variant as CalloutVariant) || 'info';
  const meta = CALLOUT_META[variant] || CALLOUT_META.info;
  const Icon = meta.icon;
  const variants: CalloutVariant[] = ['info', 'tip', 'warning', 'note'];

  const cycleVariant = () => {
    const next = variants[(variants.indexOf(variant) + 1) % variants.length];
    updateAttributes({ variant: next });
  };

  return (
    <NodeViewWrapper
      as="div"
      data-type="callout"
      data-variant={variant}
      className="group relative my-4 rounded-xl border px-4 py-3.5 transition-colors"
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          contentEditable={false}
          disabled={!editor.isEditable}
          onClick={cycleVariant}
          title={editor.isEditable ? `Callout: ${meta.label} (click to switch style)` : meta.label}
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-white/80 dark:border-white/10 dark:bg-slate-900/70 ${meta.color} ${
            editor.isEditable ? 'cursor-pointer hover:scale-105 transition-transform' : 'cursor-default'
          }`}
        >
          <Icon className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <NodeViewContent className="outline-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0" />
        </div>
        {editor.isEditable && (
          <button
            type="button"
            contentEditable={false}
            onClick={deleteNode}
            title="Remove callout"
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-slate-400 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </NodeViewWrapper>
  );
};

export const CalloutNode = Node.create({
  name: 'callout',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      variant: {
        default: 'info',
        parseHTML: (el) => el.getAttribute('data-variant') || 'info',
        renderHTML: (attrs) => ({ 'data-variant': attrs.variant }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes({ 'data-type': 'callout' }, HTMLAttributes), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutNodeView);
  },

  addCommands() {
    return {
      setCallout:
        (variant: CalloutVariant = 'info') =>
        ({ commands }) =>
          commands.wrapIn(this.name, { variant }),
      toggleCallout:
        (variant: CalloutVariant = 'info') =>
        ({ commands }) =>
          commands.toggleWrap(this.name, { variant }),
    };
  },
});

/* ==========================================================================
   2. Collapsible Toggle / Details Block
   ========================================================================== */

const ToggleBlockView: React.FC<NodeViewProps> = ({ node, updateAttributes, editor, deleteNode }) => {
  const [isOpen, setIsOpen] = useState(true);
  const title = (node.attrs.title as string) || 'Toggle section';

  return (
    <NodeViewWrapper
      as="div"
      data-type="toggle-block"
      className="group my-4 rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]"
    >
      <div
        contentEditable={false}
        className="flex items-center gap-2 px-3.5 py-2.5 border-b border-transparent data-[open=true]:border-[#E4E7EC] dark:data-[open=true]:border-[#232B3D]"
        data-open={isOpen}
      >
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label={isOpen ? 'Collapse section' : 'Expand section'}
        >
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <input
          type="text"
          value={title}
          readOnly={!editor.isEditable}
          onChange={(e) => updateAttributes({ title: e.target.value })}
          placeholder="Section title..."
          className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none dark:text-slate-100"
        />
        {editor.isEditable && (
          <button
            type="button"
            onClick={deleteNode}
            title="Delete toggle block"
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-slate-400 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div className={isOpen ? 'px-4 py-3' : 'hidden'}>
        <NodeViewContent className="outline-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0" />
      </div>
    </NodeViewWrapper>
  );
};

export const ToggleBlockNode = Node.create({
  name: 'toggleBlock',
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      title: {
        default: 'Toggle section',
        parseHTML: (el) =>
          el.getAttribute('data-title') ||
          el.querySelector('summary')?.textContent?.trim() ||
          'Toggle section',
        renderHTML: (attrs) => ({ 'data-title': attrs.title }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'details[data-type="toggle-block"]' }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      'details',
      mergeAttributes({ 'data-type': 'toggle-block', open: 'open' }, HTMLAttributes),
      ['summary', {}, node.attrs.title || 'Toggle section'],
      ['div', {}, 0],
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ToggleBlockView);
  },

  addCommands() {
    return {
      insertToggleBlock:
        (title = 'Collapsible details') =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { title },
            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Write hidden or expandable notes here...' }] }],
          }),
    };
  },
});

/* ==========================================================================
   3. Safe Allowlisted Video Embed Node (YouTube / Vimeo)
   ========================================================================== */

export const VideoEmbedNode = Node.create({
  name: 'videoEmbed',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (el) => {
          const iframe = el.querySelector('iframe');
          const raw = iframe?.getAttribute('src') || el.getAttribute('data-src') || '';
          return parseSafeVideoEmbedUrl(raw);
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="video-embed"]' }];
  },

  renderHTML({ node }) {
    const safeSrc = parseSafeVideoEmbedUrl(node.attrs.src || '');
    if (!safeSrc) {
      return ['div', { 'data-type': 'video-embed' }, 'Invalid video embed URL'];
    }
    return [
      'div',
      { 'data-type': 'video-embed', 'data-src': safeSrc },
      [
        'iframe',
        {
          src: safeSrc,
          title: 'Embedded video',
          frameborder: '0',
          loading: 'lazy',
          referrerpolicy: 'strict-origin-when-cross-origin',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: 'true',
        },
      ],
    ];
  },

  addCommands() {
    return {
      insertVideoEmbed:
        (url: string) =>
        ({ commands }) => {
          const safeUrl = parseSafeVideoEmbedUrl(url);
          if (!safeUrl) return false;
          return commands.insertContent({
            type: this.name,
            attrs: { src: safeUrl },
          });
        },
    };
  },
});

/* ==========================================================================
   4. Print Page Break Node
   ========================================================================== */

export const PageBreakNode = Node.create({
  name: 'pageBreak',
  group: 'block',
  atom: true,

  parseHTML() {
    return [{ tag: 'div[data-type="page-break"]' }];
  },

  renderHTML() {
    return ['div', { 'data-type': 'page-break', role: 'separator' }];
  },

  addCommands() {
    return {
      insertPageBreak:
        () =>
        ({ commands }) =>
          commands.insertContent([{ type: this.name }, { type: 'paragraph' }]),
    };
  },
});

/* ==========================================================================
   5. Paragraph / Heading Indentation Extension
   ========================================================================== */

export const IndentExtension = Extension.create({
  name: 'indent',

  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'blockquote'],
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) => {
              const raw = element.getAttribute('data-indent');
              const parsed = raw ? parseInt(raw, 10) : 0;
              return Number.isFinite(parsed) ? Math.max(0, Math.min(6, parsed)) : 0;
            },
            renderHTML: (attributes) => {
              const indent = Number(attributes.indent || 0);
              if (!indent) return {};
              return {
                'data-indent': String(indent),
                style: `margin-left: ${indent * 2}rem`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    const updateIndent =
      (delta: number) =>
      ({ tr, state, dispatch }: { tr: any; state: any; dispatch?: (tr: any) => void }) => {
        const { from, to } = state.selection;
        let changed = false;

        state.doc.nodesBetween(from, to, (node: any, pos: number) => {
          if (['paragraph', 'heading', 'blockquote'].includes(node.type.name)) {
            const current = Number(node.attrs.indent || 0);
            const next = Math.max(0, Math.min(6, current + delta));
            if (next !== current) {
              tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: next });
              changed = true;
            }
          }
        });

        if (changed && dispatch) {
          dispatch(tr);
        }
        return changed;
      };

    return {
      indent: () => updateIndent(1),
      outdent: () => updateIndent(-1),
    };
  },
});

/* ==========================================================================
   6. Extended Table Cells with Background Fill Support
   ========================================================================== */

export const TableCellExtended = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: (el) => el.style.backgroundColor || null,
        renderHTML: (attrs) =>
          attrs.backgroundColor ? { style: `background-color: ${attrs.backgroundColor}` } : {},
      },
    };
  },
});

export const TableHeaderExtended = TableHeader.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      backgroundColor: {
        default: null,
        parseHTML: (el) => el.style.backgroundColor || null,
        renderHTML: (attrs) =>
          attrs.backgroundColor ? { style: `background-color: ${attrs.backgroundColor}` } : {},
      },
    };
  },
});

/* ==========================================================================
   7. Find & Replace ProseMirror Plugin Extension
   ========================================================================== */

export interface SearchResultRange {
  from: number;
  to: number;
}

export interface SearchStorage {
  searchTerm: string;
  replaceTerm: string;
  caseSensitive: boolean;
  results: SearchResultRange[];
  currentIndex: number;
}

const searchPluginKey = new PluginKey('scribeKitSearch');

function computeSearchResults(
  doc: any,
  searchTerm: string,
  caseSensitive: boolean
): SearchResultRange[] {
  if (!searchTerm) return [];
  const results: SearchResultRange[] = [];
  const needle = caseSensitive ? searchTerm : searchTerm.toLowerCase();

  doc.descendants((node: any, pos: number) => {
    if (!node.isText || !node.text) return;
    const haystack = caseSensitive ? node.text : node.text.toLowerCase();
    let idx = haystack.indexOf(needle);
    while (idx !== -1) {
      results.push({ from: pos + idx, to: pos + idx + searchTerm.length });
      idx = haystack.indexOf(needle, idx + Math.max(1, searchTerm.length));
    }
  });

  return results;
}

export const SearchAndReplaceExtension = Extension.create<Record<string, never>, SearchStorage>({
  name: 'searchAndReplace',

  addStorage() {
    return {
      searchTerm: '',
      replaceTerm: '',
      caseSensitive: false,
      results: [],
      currentIndex: 0,
    };
  },

  addCommands() {
    return {
      setSearchTerm:
        (searchTerm: string) =>
        ({ editor, dispatch }) => {
          this.storage.searchTerm = searchTerm;
          this.storage.currentIndex = 0;
          if (dispatch) {
            editor.view.dispatch(editor.state.tr.setMeta(searchPluginKey, { updated: true }));
          }
          return true;
        },

      setReplaceTerm:
        (replaceTerm: string) =>
        () => {
          this.storage.replaceTerm = replaceTerm;
          return true;
        },

      setCaseSensitive:
        (caseSensitive: boolean) =>
        ({ editor, dispatch }) => {
          this.storage.caseSensitive = caseSensitive;
          this.storage.currentIndex = 0;
          if (dispatch) {
            editor.view.dispatch(editor.state.tr.setMeta(searchPluginKey, { updated: true }));
          }
          return true;
        },

      nextSearchResult:
        () =>
        ({ editor, dispatch }) => {
          const total = this.storage.results.length;
          if (total === 0) return false;
          this.storage.currentIndex = (this.storage.currentIndex + 1) % total;
          const target = this.storage.results[this.storage.currentIndex];
          if (dispatch && target) {
            const tr = editor.state.tr.setMeta(searchPluginKey, { updated: true });
            editor.view.dispatch(tr);
            editor.commands.setTextSelection(target);
            const dom = editor.view.domAtPos(target.from).node;
            if (dom instanceof Element) {
              dom.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (dom.parentElement) {
              dom.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
          return true;
        },

      prevSearchResult:
        () =>
        ({ editor, dispatch }) => {
          const total = this.storage.results.length;
          if (total === 0) return false;
          this.storage.currentIndex = (this.storage.currentIndex - 1 + total) % total;
          const target = this.storage.results[this.storage.currentIndex];
          if (dispatch && target) {
            const tr = editor.state.tr.setMeta(searchPluginKey, { updated: true });
            editor.view.dispatch(tr);
            editor.commands.setTextSelection(target);
            const dom = editor.view.domAtPos(target.from).node;
            if (dom instanceof Element) {
              dom.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (dom.parentElement) {
              dom.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
          return true;
        },

      replaceCurrent:
        () =>
        ({ tr, dispatch }) => {
          const current = this.storage.results[this.storage.currentIndex];
          if (!current) return false;
          if (dispatch) {
            tr.insertText(this.storage.replaceTerm, current.from, current.to);
            tr.setMeta(searchPluginKey, { updated: true });
            dispatch(tr);
          }
          return true;
        },

      replaceAll:
        () =>
        ({ tr, dispatch }) => {
          if (this.storage.results.length === 0) return false;
          if (dispatch) {
            for (let i = this.storage.results.length - 1; i >= 0; i--) {
              const r = this.storage.results[i];
              tr.insertText(this.storage.replaceTerm, r.from, r.to);
            }
            tr.setMeta(searchPluginKey, { updated: true });
            dispatch(tr);
          }
          return true;
        },

      clearSearch:
        () =>
        ({ editor, dispatch }) => {
          this.storage.searchTerm = '';
          this.storage.results = [];
          this.storage.currentIndex = 0;
          if (dispatch) {
            editor.view.dispatch(editor.state.tr.setMeta(searchPluginKey, { updated: true }));
          }
          return true;
        },
    };
  },

  addProseMirrorPlugins() {
    const storage = this.storage;

    return [
      new Plugin({
        key: searchPluginKey,
        state: {
          init: () => DecorationSet.empty,
          apply: (tr, oldSet, _oldState, newState) => {
            if (!storage.searchTerm) {
              storage.results = [];
              storage.currentIndex = 0;
              return DecorationSet.empty;
            }

            if (tr.docChanged || tr.getMeta(searchPluginKey)) {
              const results = computeSearchResults(
                newState.doc,
                storage.searchTerm,
                storage.caseSensitive
              );
              storage.results = results;
              if (storage.currentIndex >= results.length) {
                storage.currentIndex = Math.max(0, results.length - 1);
              }
              const decorations = results.map((r, idx) =>
                Decoration.inline(r.from, r.to, {
                  class:
                    idx === storage.currentIndex ? 'sk-search-match-active' : 'sk-search-match',
                })
              );
              return DecorationSet.create(newState.doc, decorations);
            }

            return oldSet.map(tr.mapping, tr.doc);
          },
        },
        props: {
          decorations(state) {
            return this.getState(state);
          },
        },
      }),
    ];
  },
});
