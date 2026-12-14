import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Highlighter,
  Link2,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Table,
  ImagePlus,
  Code2,
  Minus,
  Info,
  Lightbulb,
  AlertTriangle,
  ChevronRightSquare,
  SeparatorHorizontal,
  Calendar,
  Rows2,
  Columns2,
  Trash2,
  Merge,
  Split,
  PaintBucket,
  X,
  Check,
} from 'lucide-react';
import { sanitizeLinkUrl } from '../utils/sanitize';

/* ==========================================================================
   1. Selection Bubble Menu (Floating Inline Toolbar on Text Selection)
   ========================================================================== */

interface SelectionBubbleMenuProps {
  editor: Editor;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export const SelectionBubbleMenu: React.FC<SelectionBubbleMenuProps> = ({
  editor,
  containerRef,
}) => {
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const [editingLink, setEditingLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    const updatePosition = () => {
      if (!editor.isEditable || !editor.isFocused) {
        if (!editingLink) setCoords(null);
        return;
      }

      const { selection } = editor.state;
      if (
        selection.empty ||
        editor.isActive('codeBlock') ||
        editor.isActive('dynamicImage')
      ) {
        if (!editingLink) setCoords(null);
        return;
      }

      const container = containerRef.current;
      if (!container) return;

      try {
        const start = editor.view.coordsAtPos(selection.from);
        const end = editor.view.coordsAtPos(selection.to);
        const box = container.getBoundingClientRect();
        const midX = (start.left + end.left) / 2 - box.left;
        const topY = start.top - box.top - 48;

        const clampedLeft = Math.max(150, Math.min(box.width - 150, midX));
        setCoords({ top: Math.max(8, topY), left: clampedLeft });
      } catch {
        setCoords(null);
      }
    };

    editor.on('selectionUpdate', updatePosition);
    editor.on('transaction', updatePosition);
    editor.on('blur', () => {
      setTimeout(() => {
        if (!editingLink) setCoords(null);
      }, 140);
    });

    return () => {
      editor.off('selectionUpdate', updatePosition);
      editor.off('transaction', updatePosition);
    };
  }, [editor, containerRef, editingLink]);

  if (!coords) return null;

  const applyLink = () => {
    setLinkError(null);
    if (!linkUrl.trim()) {
      editor.chain().focus().unsetLink().run();
      setEditingLink(false);
      return;
    }
    const safe = sanitizeLinkUrl(linkUrl);
    if (!safe) {
      setLinkError('Invalid URL');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run();
    setEditingLink(false);
  };

  return (
    <div
      style={{ top: coords.top, left: coords.left }}
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).tagName !== 'INPUT') {
          e.preventDefault();
        }
      }}
      className="no-print absolute z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border border-[#E4E7EC] bg-white/95 p-1 shadow-xl backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#171E2E]/95"
    >
      {editingLink ? (
        <div className="flex items-center gap-1 px-1">
          <input
            type="text"
            autoFocus
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              setLinkError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyLink();
              } else if (e.key === 'Escape') {
                setEditingLink(false);
              }
            }}
            placeholder="https://..."
            className="h-7 w-44 rounded-md border border-[#E4E7EC] bg-white px-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
          />
          {linkError && <span className="text-[11px] text-red-500">{linkError}</span>}
          <button
            type="button"
            onClick={applyLink}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#2563EB] text-white hover:bg-blue-700"
            title="Apply link"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setEditingLink(false)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          {[
            {
              label: 'Bold',
              icon: Bold,
              active: editor.isActive('bold'),
              action: () => editor.chain().focus().toggleBold().run(),
            },
            {
              label: 'Italic',
              icon: Italic,
              active: editor.isActive('italic'),
              action: () => editor.chain().focus().toggleItalic().run(),
            },
            {
              label: 'Underline',
              icon: Underline,
              active: editor.isActive('underline'),
              action: () => editor.chain().focus().toggleUnderline().run(),
            },
            {
              label: 'Strikethrough',
              icon: Strikethrough,
              active: editor.isActive('strike'),
              action: () => editor.chain().focus().toggleStrike().run(),
            },
            {
              label: 'Inline code',
              icon: Code,
              active: editor.isActive('code'),
              action: () => editor.chain().focus().toggleCode().run(),
            },
            {
              label: 'Highlight',
              icon: Highlighter,
              active: editor.isActive('highlight'),
              action: () =>
                editor.chain().focus().toggleHighlight({ color: '#FEF08A' }).run(),
            },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                title={btn.label}
                onClick={btn.action}
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                  btn.active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}

          <div className="mx-0.5 h-4 w-px bg-[#E4E7EC] dark:bg-[#232B3D]" />

          <button
            type="button"
            title="Add or edit link"
            onClick={() => {
              const existing = editor.getAttributes('link').href || '';
              setLinkUrl(existing);
              setLinkError(null);
              setEditingLink(true);
            }}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              editor.isActive('link')
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="Heading 2"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`flex h-7 items-center justify-center rounded-lg px-1.5 text-xs font-semibold transition-colors ${
              editor.isActive('heading', { level: 2 })
                ? 'bg-[#2563EB] text-white'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            H2
          </button>
        </>
      )}
    </div>
  );
};

/* ==========================================================================
   2. Contextual Table Toolbar (Shown whenever cursor is inside a table)
   ========================================================================== */

const CELL_COLORS = [
  { label: 'Clear', value: '' },
  { label: 'Slate', value: 'rgba(148, 163, 184, 0.16)' },
  { label: 'Blue', value: 'rgba(37, 99, 235, 0.12)' },
  { label: 'Emerald', value: 'rgba(22, 163, 74, 0.12)' },
  { label: 'Amber', value: 'rgba(217, 119, 6, 0.14)' },
  { label: 'Rose', value: 'rgba(225, 29, 72, 0.12)' },
];

export const TableContextBar: React.FC<{ editor: Editor }> = ({ editor }) => {
  const [showColors, setShowColors] = useState(false);

  if (!editor.isEditable || !editor.isActive('table')) return null;

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E7EC] bg-blue-50/70 px-4 py-1.5 dark:border-[#232B3D] dark:bg-blue-950/30">
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
          Table
        </span>

        <button
          type="button"
          onClick={() => editor.chain().focus().addRowBefore().run()}
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Rows2 className="h-3.5 w-3.5" /> +Row Above
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().addRowAfter().run()}
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          +Row Below
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().deleteRow().run()}
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          −Row
        </button>

        <div className="mx-1 h-4 w-px bg-blue-200 dark:bg-slate-700" />

        <button
          type="button"
          onClick={() => editor.chain().focus().addColumnBefore().run()}
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Columns2 className="h-3.5 w-3.5" /> +Col Left
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().addColumnAfter().run()}
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          +Col Right
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().deleteColumn().run()}
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          −Col
        </button>

        <div className="mx-1 h-4 w-px bg-blue-200 dark:bg-slate-700" />

        <button
          type="button"
          onClick={() => editor.chain().focus().mergeCells().run()}
          disabled={!editor.can().mergeCells()}
          title="Merge selected cells"
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Merge className="h-3.5 w-3.5" /> Merge
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().splitCell().run()}
          disabled={!editor.can().splitCell()}
          title="Split merged cell"
          className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Split className="h-3.5 w-3.5" /> Split
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeaderRow().run()}
          className="h-7 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Header Row
        </button>

        {/* Cell background fill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowColors((v) => !v)}
            className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <PaintBucket className="h-3.5 w-3.5" /> Cell Fill
          </button>
          {showColors && (
            <div className="absolute top-8 left-0 z-30 flex items-center gap-1 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-lg dark:border-[#232B3D] dark:bg-[#171E2E]">
              {CELL_COLORS.map((swatch) => (
                <button
                  key={swatch.label}
                  type="button"
                  title={swatch.label}
                  onClick={() => {
                    editor
                      .chain()
                      .focus()
                      .setCellAttribute('backgroundColor', swatch.value || null)
                      .run();
                    setShowColors(false);
                  }}
                  className="h-6 w-6 rounded-md border border-[#CBD2DF] dark:border-[#33415C]"
                  style={{ backgroundColor: swatch.value || 'transparent' }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => editor.chain().focus().deleteTable().run()}
        className="flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/15 whitespace-nowrap"
      >
        <Trash2 className="h-3.5 w-3.5" /> Delete Table
      </button>
    </div>
  );
};

/* ==========================================================================
   3. Keyboard-Navigable Slash Command Palette (`/`)
   ========================================================================== */

interface SlashCommandItem {
  id: string;
  label: string;
  description: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  action: (editor: Editor, openImageModal: () => void) => void;
}

const SLASH_COMMANDS: SlashCommandItem[] = [
  {
    id: 'h1',
    label: 'Heading 1',
    description: 'Primary document title',
    keywords: 'title heading h1',
    icon: Heading1,
    action: (e) => e.chain().focus().setHeading({ level: 1 }).run(),
  },
  {
    id: 'h2',
    label: 'Heading 2',
    description: 'Major section heading',
    keywords: 'section heading h2',
    icon: Heading2,
    action: (e) => e.chain().focus().setHeading({ level: 2 }).run(),
  },
  {
    id: 'h3',
    label: 'Heading 3',
    description: 'Subsection heading',
    keywords: 'sub heading h3',
    icon: Heading3,
    action: (e) => e.chain().focus().setHeading({ level: 3 }).run(),
  },
  {
    id: 'image',
    label: 'Dynamic Image',
    description: 'Upload, URL, or sample gallery with crop & resize',
    keywords: 'image photo picture media figure',
    icon: ImagePlus,
    action: (_e, openImageModal) => openImageModal(),
  },
  {
    id: 'table',
    label: 'Table (3 × 3)',
    description: 'Structured data table with header row',
    keywords: 'table grid spreadsheet',
    icon: Table,
    action: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  {
    id: 'bullet',
    label: 'Bullet List',
    description: 'Unordered list of items',
    keywords: 'list bullet ul',
    icon: List,
    action: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    id: 'ordered',
    label: 'Numbered List',
    description: 'Sequential numbered list',
    keywords: 'list ordered number ol',
    icon: ListOrdered,
    action: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    id: 'checklist',
    label: 'Task Checklist',
    description: 'Interactive to-do checkboxes',
    keywords: 'task todo checklist checkbox',
    icon: CheckSquare,
    action: (e) => e.chain().focus().toggleTaskList().run(),
  },
  {
    id: 'code',
    label: 'Code Block',
    description: 'Syntax-highlighted fenced code block',
    keywords: 'code snippet pre syntax',
    icon: Code2,
    action: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: 'quote',
    label: 'Blockquote',
    description: 'Editorial pull quote',
    keywords: 'quote citation blockquote',
    icon: Quote,
    action: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    id: 'callout-info',
    label: 'Info Callout',
    description: 'Highlighted informational note',
    keywords: 'callout info notice box',
    icon: Info,
    action: (e) => e.chain().focus().setCallout('info').run(),
  },
  {
    id: 'callout-tip',
    label: 'Tip Callout',
    description: 'Helpful best-practice tip',
    keywords: 'callout tip advice',
    icon: Lightbulb,
    action: (e) => e.chain().focus().setCallout('tip').run(),
  },
  {
    id: 'callout-warning',
    label: 'Warning Callout',
    description: 'Important caution or alert',
    keywords: 'callout warning alert caution',
    icon: AlertTriangle,
    action: (e) => e.chain().focus().setCallout('warning').run(),
  },
  {
    id: 'toggle',
    label: 'Collapsible Toggle',
    description: 'Expandable details block',
    keywords: 'toggle details accordion collapse',
    icon: ChevronRightSquare,
    action: (e) => e.chain().focus().insertToggleBlock().run(),
  },
  {
    id: 'divider',
    label: 'Divider',
    description: 'Horizontal hairline rule',
    keywords: 'hr divider line separator',
    icon: Minus,
    action: (e) => e.chain().focus().setHorizontalRule().run(),
  },
  {
    id: 'pagebreak',
    label: 'Page Break',
    description: 'Force a new page when printing to PDF',
    keywords: 'page break print pdf',
    icon: SeparatorHorizontal,
    action: (e) => e.chain().focus().insertPageBreak().run(),
  },
  {
    id: 'date',
    label: 'Today’s Date',
    description: 'Insert formatted current date',
    keywords: 'date today timestamp time',
    icon: Calendar,
    action: (e) =>
      e
        .chain()
        .focus()
        .insertContent(
          new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        )
        .run(),
  },
];

interface SlashCommandMenuProps {
  editor: Editor;
  containerRef: React.RefObject<HTMLDivElement | null>;
  enabled: boolean;
  onOpenImageModal: () => void;
}

export const SlashCommandMenu: React.FC<SlashCommandMenuProps> = ({
  editor,
  containerRef,
  enabled,
  onOpenImageModal,
}) => {
  const [slashState, setSlashState] = useState<{
    query: string;
    range: { from: number; to: number };
    top: number;
    left: number;
  } | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const stateRef = useRef(slashState);
  stateRef.current = slashState;

  const filtered = useMemo(() => {
    if (!slashState) return [];
    const q = slashState.query.toLowerCase();
    if (!q) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [slashState]);

  const filteredRef = useRef(filtered);
  filteredRef.current = filtered;
  const selectedRef = useRef(selectedIndex);
  selectedRef.current = selectedIndex;

  const executeCommand = (item: SlashCommandItem) => {
    const active = stateRef.current;
    if (!active) return;
    editor.chain().focus().deleteRange(active.range).run();
    item.action(editor, onOpenImageModal);
    setSlashState(null);
  };

  useEffect(() => {
    if (!enabled) {
      setSlashState(null);
      return;
    }

    const detectSlash = () => {
      if (!editor.isEditable || !editor.isFocused) {
        setSlashState(null);
        return;
      }

      const { selection } = editor.state;
      if (!selection.empty || editor.isActive('codeBlock')) {
        setSlashState(null);
        return;
      }

      const { $from } = selection;
      const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc');
      const match = textBefore.match(/(?:^|\s)\/([a-zA-Z0-9-]*)$/);

      if (!match) {
        setSlashState(null);
        return;
      }

      const query = match[1] || '';
      const slashOffset = $from.pos - query.length - 1;
      const container = containerRef.current;
      if (!container) return;

      try {
        const coords = editor.view.coordsAtPos($from.pos);
        const box = container.getBoundingClientRect();
        const left = Math.max(12, Math.min(box.width - 280, coords.left - box.left));
        const top = coords.bottom - box.top + 8;
        setSlashState({
          query,
          range: { from: slashOffset, to: $from.pos },
          top,
          left,
        });
        setSelectedIndex(0);
      } catch {
        setSlashState(null);
      }
    };

    const dom = editor.view.dom;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!stateRef.current || filteredRef.current.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % filteredRef.current.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + filteredRef.current.length) % filteredRef.current.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const chosen = filteredRef.current[selectedRef.current];
        if (chosen) executeCommand(chosen);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setSlashState(null);
      }
    };

    editor.on('selectionUpdate', detectSlash);
    editor.on('update', detectSlash);
    dom.addEventListener('keydown', handleKeyDown, true);

    return () => {
      editor.off('selectionUpdate', detectSlash);
      editor.off('update', detectSlash);
      dom.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [editor, containerRef, enabled]);

  if (!slashState || filtered.length === 0) return null;

  return (
    <div
      style={{ top: slashState.top, left: slashState.left }}
      onMouseDown={(e) => e.preventDefault()}
      className="no-print absolute z-40 max-h-72 w-68 overflow-y-auto rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-2xl dark:border-[#232B3D] dark:bg-[#171E2E]"
    >
      <div className="px-2 py-1 text-[11px] font-medium text-slate-400">
        Insert block
      </div>
      {filtered.map((item, idx) => {
        const Icon = item.icon;
        const active = idx === selectedIndex;
        return (
          <button
            key={item.id}
            type="button"
            onMouseEnter={() => setSelectedIndex(idx)}
            onClick={() => executeCommand(item)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors ${
              active
                ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
            }`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-slate-600 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-300">
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">{item.label}</span>
              <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                {item.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
