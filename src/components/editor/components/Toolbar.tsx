import React, { useEffect, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Subscript,
  Superscript,
  RemoveFormatting,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentIncrease,
  IndentDecrease,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code2,
  Link2,
  Unlink,
  ImagePlus,
  Table,
  Minus,
  Video,
  Smile,
  Omega,
  Search,
  Maximize2,
  Minimize2,
  ChevronDown,
  Highlighter,
  Palette,
  Info,
  Lightbulb,
  AlertTriangle,
  StickyNote,
  ChevronRightSquare,
  SeparatorHorizontal,
  Calendar,
  Plus,
} from 'lucide-react';
import type { EnabledToolsConfig, ToolbarMode } from '../types';
import { parseSafeVideoEmbedUrl, sanitizeLinkUrl } from '../utils/sanitize';

const FONT_FAMILIES = [
  { label: 'Default Sans', value: '' },
  { label: 'Source Serif', value: '"Source Serif 4", Georgia, serif' },
  { label: 'Georgia Serif', value: 'Georgia, serif' },
  { label: 'JetBrains Mono', value: '"JetBrains Mono", monospace' },
  { label: 'System UI', value: 'system-ui, sans-serif' },
];

const FONT_SIZES = ['12px', '14px', '15px', '16px', '18px', '20px', '24px', '30px', '36px', '48px'];
const LINE_HEIGHTS = [
  { label: 'Tight (1.25)', value: '1.25' },
  { label: 'Snug (1.5)', value: '1.5' },
  { label: 'Editorial (1.7)', value: '1.7' },
  { label: 'Relaxed (2.0)', value: '2.0' },
];

const TEXT_COLORS = [
  '#111827',
  '#4B5563',
  '#DC2626',
  '#EA580C',
  '#D97706',
  '#16A34A',
  '#0D9488',
  '#2563EB',
  '#4F46E5',
  '#9333EA',
  '#DB2777',
  '#FFFFFF',
];

const HIGHLIGHT_COLORS = [
  '#FEF08A',
  '#FDE68A',
  '#BBF7D0',
  '#BAE6FD',
  '#DDD6FE',
  '#FBCFE8',
  '#FED7AA',
  '#E2E8F0',
];

const SPECIAL_SYMBOLS = [
  '©', '®', '™', '§', '¶', '†', '‡', '•', '…', '—', '–', '«', '»',
  '±', '×', '÷', '≠', '≤', '≥', '≈', '∞', '√', '∑', '∏', '∫', '∂',
  '°', 'µ', 'π', 'Ω', 'α', 'β', 'γ', 'δ', 'λ', 'θ',
  '←', '→', '↑', '↓', '↔', '⇒', '⇔', '✓', '✕', '★', '€', '£', '¥', '৳',
];

const EMOJI_ITEMS = [
  '😀', '😊', '🙌', '👏', '🔥', '✨', '💡', '🚀', '🎯', '✅', '⚠️', '📌',
  '📝', '📚', '📊', '📈', '🎨', '📸', '💻', '⚙️', '🔒', '🌐', '📦', '🎉',
  '👍', '👎', '❤️', '💬', '📅', '⏱️', '🧭', '🛠️',
];

type PopoverId =
  | null
  | 'blocks'
  | 'fontFamily'
  | 'fontSize'
  | 'textColor'
  | 'highlight'
  | 'link'
  | 'table'
  | 'video'
  | 'symbols'
  | 'emoji'
  | 'lineHeight';

interface ToolbarProps {
  editor: Editor;
  mode: ToolbarMode;
  tools: EnabledToolsConfig;
  isFullscreen: boolean;
  showFindReplace: boolean;
  stickyToolbar?: boolean;
  stickyTopOffset?: string;
  onToggleFullscreen: () => void;
  onToggleFindReplace: () => void;
  onOpenImageModal: () => void;
  onNotify?: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

const ToolBtn: React.FC<{
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ title, active, disabled, onClick, children }) => (
  <button
    type="button"
    title={title}
    disabled={disabled}
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-xs font-medium transition-colors disabled:opacity-35 ${
      active
        ? 'bg-[#2563EB] text-white'
        : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
    }`}
  >
    {children}
  </button>
);

const Divider = () => (
  <div className="mx-1 h-5 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" />
);

export const Toolbar: React.FC<ToolbarProps> = ({
  editor,
  mode,
  tools,
  isFullscreen,
  showFindReplace,
  stickyToolbar = false,
  stickyTopOffset = '0px',
  onToggleFullscreen,
  onToggleFindReplace,
  onOpenImageModal,
  onNotify,
}) => {
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [openPopover, setOpenPopover] = useState<PopoverId>(null);
  const [customColor, setCustomColor] = useState('#2563EB');
  const [linkInput, setLinkInput] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(true);
  const [videoInput, setVideoInput] = useState('');
  const [tableHover, setTableHover] = useState({ rows: 3, cols: 3 });

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  if (!editor.isEditable) return null;

  const togglePopover = (id: PopoverId) => {
    setOpenPopover((prev) => (prev === id ? null : id));
  };

  const activeBlockLabel = () => {
    for (let lvl = 1; lvl <= 6; lvl++) {
      if (editor.isActive('heading', { level: lvl })) return `Heading ${lvl}`;
    }
    if (editor.isActive('blockquote')) return 'Quote';
    if (editor.isActive('callout')) return 'Callout';
    if (editor.isActive('codeBlock')) return 'Code Block';
    return 'Paragraph';
  };

  const currentFontFamily = editor.getAttributes('textStyle').fontFamily || '';
  const currentFontFamilyLabel =
    FONT_FAMILIES.find((f) => f.value === currentFontFamily)?.label || 'Default Sans';
  const currentFontSize = editor.getAttributes('textStyle').fontSize || '16px';
  const currentTextColor = editor.getAttributes('textStyle').color || '';

  const stepFontSize = (delta: number) => {
    const parsed = parseInt(currentFontSize, 10) || 16;
    const next = Math.max(10, Math.min(72, parsed + delta));
    editor.chain().focus().setFontSize(`${next}px`).run();
  };

  const applyLink = () => {
    if (!linkInput.trim()) {
      editor.chain().focus().unsetLink().run();
      setOpenPopover(null);
      return;
    }
    const safe = sanitizeLinkUrl(linkInput);
    if (!safe) {
      onNotify?.('Enter a valid http://, https://, or mailto: URL', 'error');
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({
        href: safe,
        target: linkNewTab ? '_blank' : null,
        rel: linkNewTab ? 'noopener noreferrer' : null,
      })
      .run();
    setOpenPopover(null);
  };

  const applyVideoEmbed = () => {
    const safe = parseSafeVideoEmbedUrl(videoInput);
    if (!safe) {
      onNotify?.('Only valid YouTube or Vimeo URLs are supported', 'error');
      return;
    }
    editor.chain().focus().insertVideoEmbed(safe).run();
    setVideoInput('');
    setOpenPopover(null);
    onNotify?.('Video embedded', 'success');
  };

  const isMinimal = mode === 'minimal';
  const isCompact = mode === 'compact';

  return (
    <div
      ref={toolbarRef}
      style={stickyToolbar || isFullscreen ? { top: isFullscreen ? '0px' : stickyTopOffset } : undefined}
      className={`no-print flex flex-wrap items-center gap-1 border-b border-[#E4E7EC] bg-[#F7F8FA]/95 px-3 py-2 backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#171E2E]/95 ${
        stickyToolbar || isFullscreen ? 'sticky z-20' : 'relative z-10'
      }`}
    >
      {/* 1. History */}
      {tools.history && (
        <>
          <ToolBtn
            title="Undo (Ctrl/Cmd+Z)"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Redo (Ctrl/Cmd+Shift+Z)"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="h-4 w-4" />
          </ToolBtn>
          <Divider />
        </>
      )}

      {/* 2. Block Type Selector (P, H1–H6, Quote, Callouts, Toggle) */}
      {tools.typography && (
        <div className="relative">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => togglePopover('blocks')}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <span>{activeBlockLabel()}</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-60" />
          </button>

          {openPopover === 'blocks' && (
            <div className="absolute top-9 left-0 z-40 w-52 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
              <button
                type="button"
                onClick={() => {
                  editor.chain().focus().setParagraph().run();
                  setOpenPopover(null);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs ${
                  editor.isActive('paragraph')
                    ? 'bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span>Paragraph</span>
                <span className="font-mono text-[10px] text-slate-400">P</span>
              </button>
              {([1, 2, 3, 4, 5, 6] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    editor.chain().focus().toggleHeading({ level: lvl }).run();
                    setOpenPopover(null);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left ${
                    editor.isActive('heading', { level: lvl })
                      ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                      : 'text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className={
                      lvl === 1
                        ? 'text-base font-bold'
                        : lvl === 2
                          ? 'text-sm font-bold'
                          : lvl === 3
                            ? 'text-xs font-semibold'
                            : 'text-xs font-medium'
                    }
                  >
                    Heading {lvl}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">H{lvl}</span>
                </button>
              ))}

              {tools.blocks && (
                <>
                  <div className="my-1 border-t border-[#E4E7EC] dark:border-[#232B3D]" />
                  {(
                    [
                      { id: 'info', label: 'Info Callout', icon: Info },
                      { id: 'tip', label: 'Tip Callout', icon: Lightbulb },
                      { id: 'warning', label: 'Warning Callout', icon: AlertTriangle },
                      { id: 'note', label: 'Note Callout', icon: StickyNote },
                    ] as const
                  ).map((c) => {
                    const Icon = c.icon;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          editor.chain().focus().setCallout(c.id).run();
                          setOpenPopover(null);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Icon className="h-3.5 w-3.5 opacity-75" />
                        <span>{c.label}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().insertToggleBlock().run();
                      setOpenPopover(null);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ChevronRightSquare className="h-3.5 w-3.5 opacity-75" />
                    <span>Collapsible Toggle</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Font Family, Font Size & Line Height (Full mode — Custom Dropdowns immune to host @tailwindcss/forms CSS) */}
      {tools.typography && mode === 'full' && (
        <>
          <div className="relative">
            <button
              type="button"
              title="Font family"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => togglePopover('fontFamily')}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <span className="max-w-[96px] truncate">{currentFontFamilyLabel}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
            </button>
            {openPopover === 'fontFamily' && (
              <div className="absolute top-9 left-0 z-40 w-44 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                {FONT_FAMILIES.map((f) => {
                  const active = currentFontFamily === f.value;
                  return (
                    <button
                      key={f.label}
                      type="button"
                      onClick={() => {
                        if (!f.value) {
                          editor.chain().focus().unsetFontFamily().run();
                        } else {
                          editor.chain().focus().setFontFamily(f.value).run();
                        }
                        setOpenPopover(null);
                      }}
                      style={f.value ? { fontFamily: f.value } : undefined}
                      className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        active
                          ? 'bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative flex items-center rounded-lg border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]">
            <button
              type="button"
              title="Decrease font size"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => stepFontSize(-2)}
              className="flex h-8 w-6 items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="Select font size"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => togglePopover('fontSize')}
              className="flex h-8 items-center gap-1 border-x border-[#E4E7EC] px-2 font-mono text-xs tabular-nums text-slate-800 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <span>{currentFontSize}</span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>
            <button
              type="button"
              title="Increase font size"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => stepFontSize(2)}
              className="flex h-8 w-6 items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              <Plus className="h-3 w-3" />
            </button>

            {openPopover === 'fontSize' && (
              <div className="absolute top-9 left-0 z-40 max-h-56 w-28 overflow-y-auto rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                {FONT_SIZES.map((sz) => {
                  const active = currentFontSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        editor.chain().focus().setFontSize(sz).run();
                        setOpenPopover(null);
                      }}
                      className={`block w-full rounded-lg px-2.5 py-1 text-left font-mono text-xs tabular-nums transition-colors ${
                        active
                          ? 'bg-blue-50 font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative">
            <ToolBtn
              title="Line height"
              active={openPopover === 'lineHeight'}
              onClick={() => togglePopover('lineHeight')}
            >
              <span className="font-mono text-[11px]">LH</span>
            </ToolBtn>
            {openPopover === 'lineHeight' && (
              <div className="absolute top-9 left-0 z-40 w-40 rounded-xl border border-[#E4E7EC] bg-white p-1.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                {LINE_HEIGHTS.map((lh) => (
                  <button
                    key={lh.value}
                    type="button"
                    onClick={() => {
                      editor.chain().focus().setLineHeight(lh.value).run();
                      setOpenPopover(null);
                    }}
                    className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {lh.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    editor.chain().focus().unsetLineHeight().run();
                    setOpenPopover(null);
                  }}
                  className="mt-1 block w-full border-t border-[#E4E7EC] px-2.5 pt-1.5 pb-1 text-left text-xs text-slate-500 hover:text-slate-900 dark:border-[#232B3D] dark:hover:text-white"
                >
                  Reset default
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {tools.typography && <Divider />}

      {/* 3. Inline Formatting */}
      {tools.formatting && (
        <>
          <ToolBtn
            title="Bold (Ctrl/Cmd+B)"
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Italic (Ctrl/Cmd+I)"
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Underline (Ctrl/Cmd+U)"
            active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <Underline className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Strikethrough"
            active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <Strikethrough className="h-4 w-4" />
          </ToolBtn>
          {!isMinimal && (
            <>
              <ToolBtn
                title="Inline Code (Ctrl/Cmd+E)"
                active={editor.isActive('code')}
                onClick={() => editor.chain().focus().toggleCode().run()}
              >
                <Code className="h-4 w-4" />
              </ToolBtn>
              <ToolBtn
                title="Subscript"
                active={editor.isActive('subscript')}
                onClick={() => editor.chain().focus().toggleSubscript().run()}
              >
                <Subscript className="h-4 w-4" />
              </ToolBtn>
              <ToolBtn
                title="Superscript"
                active={editor.isActive('superscript')}
                onClick={() => editor.chain().focus().toggleSuperscript().run()}
              >
                <Superscript className="h-4 w-4" />
              </ToolBtn>
              <ToolBtn
                title="Clear formatting"
                onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
              >
                <RemoveFormatting className="h-4 w-4" />
              </ToolBtn>
            </>
          )}
          <Divider />
        </>
      )}

      {/* 4. Text Color & Highlight */}
      {tools.colors && !isMinimal && (
        <>
          <div className="relative">
            <ToolBtn
              title="Text color"
              active={openPopover === 'textColor'}
              onClick={() => togglePopover('textColor')}
            >
              <div className="flex flex-col items-center">
                <Palette className="h-3.5 w-3.5" />
                <span
                  className="mt-0.5 h-0.5 w-4 rounded-full"
                  style={{ backgroundColor: currentTextColor || '#2563EB' }}
                />
              </div>
            </ToolBtn>
            {openPopover === 'textColor' && (
              <div className="absolute top-9 left-0 z-40 w-52 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                <p className="mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Text Color
                </p>
                <div className="grid grid-cols-6 gap-1.5">
                  {TEXT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        editor.chain().focus().setColor(hex).run();
                        setOpenPopover(null);
                      }}
                      className="h-6 w-6 rounded-md border border-black/15 transition-transform hover:scale-110 dark:border-white/15"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#E4E7EC] pt-2.5 dark:border-[#232B3D]">
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => {
                      setCustomColor(e.target.value);
                      editor.chain().focus().setColor(e.target.value).run();
                    }}
                    className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().unsetColor().run();
                      setOpenPopover(null);
                    }}
                    className="ml-auto text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <ToolBtn
              title="Highlight color"
              active={editor.isActive('highlight') || openPopover === 'highlight'}
              onClick={() => togglePopover('highlight')}
            >
              <Highlighter className="h-4 w-4" />
            </ToolBtn>
            {openPopover === 'highlight' && (
              <div className="absolute top-9 left-0 z-40 w-48 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                <p className="mb-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Highlight
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {HIGHLIGHT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => {
                        editor.chain().focus().setHighlight({ color: hex }).run();
                        setOpenPopover(null);
                      }}
                      className="h-6 w-full rounded-md border border-black/10 transition-transform hover:scale-105"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    editor.chain().focus().unsetHighlight().run();
                    setOpenPopover(null);
                  }}
                  className="mt-2.5 w-full rounded-md border border-[#E4E7EC] py-1 text-xs text-slate-600 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Remove highlight
                </button>
              </div>
            )}
          </div>
          <Divider />
        </>
      )}

      {/* 5. Alignment & Indentation */}
      {tools.alignment && !isMinimal && (
        <>
          <ToolBtn
            title="Align left"
            active={
              editor.isActive('dynamicImage')
                ? editor.getAttributes('dynamicImage').align === 'left'
                : editor.isActive({ textAlign: 'left' })
            }
            onClick={() => {
              if (editor.isActive('dynamicImage')) {
                const curWidth = editor.getAttributes('dynamicImage').width;
                editor
                  .chain()
                  .focus()
                  .updateAttributes('dynamicImage', {
                    align: 'left',
                    width: curWidth === '100%' ? '60%' : curWidth,
                  })
                  .run();
              } else {
                editor.chain().focus().setTextAlign('left').run();
              }
            }}
          >
            <AlignLeft className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Align center"
            active={
              editor.isActive('dynamicImage')
                ? (editor.getAttributes('dynamicImage').align || 'center') === 'center'
                : editor.isActive({ textAlign: 'center' })
            }
            onClick={() => {
              if (editor.isActive('dynamicImage')) {
                editor
                  .chain()
                  .focus()
                  .updateAttributes('dynamicImage', { align: 'center' })
                  .run();
              } else {
                editor.chain().focus().setTextAlign('center').run();
              }
            }}
          >
            <AlignCenter className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Align right"
            active={
              editor.isActive('dynamicImage')
                ? editor.getAttributes('dynamicImage').align === 'right'
                : editor.isActive({ textAlign: 'right' })
            }
            onClick={() => {
              if (editor.isActive('dynamicImage')) {
                const curWidth = editor.getAttributes('dynamicImage').width;
                editor
                  .chain()
                  .focus()
                  .updateAttributes('dynamicImage', {
                    align: 'right',
                    width: curWidth === '100%' ? '60%' : curWidth,
                  })
                  .run();
              } else {
                editor.chain().focus().setTextAlign('right').run();
              }
            }}
          >
            <AlignRight className="h-4 w-4" />
          </ToolBtn>
          {!isCompact && (
            <>
              <ToolBtn
                title="Justify / Full width"
                active={
                  editor.isActive('dynamicImage')
                    ? editor.getAttributes('dynamicImage').align === 'full'
                    : editor.isActive({ textAlign: 'justify' })
                }
                onClick={() => {
                  if (editor.isActive('dynamicImage')) {
                    editor
                      .chain()
                      .focus()
                      .updateAttributes('dynamicImage', { align: 'full', width: '100%' })
                      .run();
                  } else {
                    editor.chain().focus().setTextAlign('justify').run();
                  }
                }}
              >
                <AlignJustify className="h-4 w-4" />
              </ToolBtn>
              <ToolBtn
                title="Decrease indent"
                onClick={() => editor.chain().focus().outdent().run()}
              >
                <IndentDecrease className="h-4 w-4" />
              </ToolBtn>
              <ToolBtn
                title="Increase indent"
                onClick={() => editor.chain().focus().indent().run()}
              >
                <IndentIncrease className="h-4 w-4" />
              </ToolBtn>
            </>
          )}
          <Divider />
        </>
      )}

      {/* 6. Lists */}
      {tools.lists && (
        <>
          <ToolBtn
            title="Bullet list"
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Numbered list"
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Task checklist"
            active={editor.isActive('taskList')}
            onClick={() => editor.chain().focus().toggleTaskList().run()}
          >
            <CheckSquare className="h-4 w-4" />
          </ToolBtn>
          <Divider />
        </>
      )}

      {/* 7. Links, Dynamic Images, Tables, Code, Quotes, Embeds (No nested <form> tags) */}
      {tools.links && (
        <div className="relative">
          <ToolBtn
            title="Insert or edit link"
            active={editor.isActive('link') || openPopover === 'link'}
            onClick={() => {
              setLinkInput(editor.getAttributes('link').href || '');
              togglePopover('link');
            }}
          >
            <Link2 className="h-4 w-4" />
          </ToolBtn>
          {openPopover === 'link' && (
            <div className="absolute top-9 right-0 z-40 w-72 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl sm:left-0 sm:right-auto dark:border-[#232B3D] dark:bg-[#171E2E]">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Link URL
              </label>
              <input
                type="text"
                autoFocus
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLink();
                  }
                }}
                placeholder="https://example.com"
                className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={linkNewTab}
                  onChange={(e) => setLinkNewTab(e.target.checked)}
                  className="accent-[#2563EB]"
                />
                Open in new tab
              </label>
              <div className="mt-2.5 flex items-center justify-between">
                {editor.isActive('link') ? (
                  <button
                    type="button"
                    onClick={() => {
                      editor.chain().focus().unsetLink().run();
                      setOpenPopover(null);
                    }}
                    className="flex items-center gap-1 text-xs text-red-600 hover:underline dark:text-red-400"
                  >
                    <Unlink className="h-3.5 w-3.5" /> Remove
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={applyLink}
                  className="rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tools.images && (
        <ToolBtn title="Insert dynamic image (upload, URL, gallery)" onClick={onOpenImageModal}>
          <ImagePlus className="h-4 w-4" />
        </ToolBtn>
      )}

      {tools.tables && !isMinimal && (
        <div className="relative">
          <ToolBtn
            title="Insert table"
            active={editor.isActive('table') || openPopover === 'table'}
            onClick={() => togglePopover('table')}
          >
            <Table className="h-4 w-4" />
          </ToolBtn>
          {openPopover === 'table' && (
            <div className="absolute top-9 right-0 z-40 w-52 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl sm:left-0 sm:right-auto dark:border-[#232B3D] dark:bg-[#171E2E]">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">Insert Table</span>
                <span className="font-mono text-[11px] tabular-nums text-slate-500">
                  {tableHover.rows} × {tableHover.cols}
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {Array.from({ length: 64 }).map((_, idx) => {
                  const r = Math.floor(idx / 8) + 1;
                  const c = (idx % 8) + 1;
                  const active = r <= tableHover.rows && c <= tableHover.cols;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => setTableHover({ rows: r, cols: c })}
                      onClick={() => {
                        editor
                          .chain()
                          .focus()
                          .insertTable({ rows: r, cols: c, withHeaderRow: true })
                          .run();
                        setOpenPopover(null);
                      }}
                      className={`h-4 w-4 rounded-[3px] border transition-colors ${
                        active
                          ? 'border-[#2563EB] bg-blue-500/30'
                          : 'border-[#E4E7EC] bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723]'
                      }`}
                      aria-label={`Insert ${r} by ${c} table`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {tools.blocks && !isMinimal && (
        <ToolBtn
          title="Blockquote"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolBtn>
      )}

      {tools.codeBlocks && (
        <ToolBtn
          title="Code block"
          active={editor.isActive('codeBlock')}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 className="h-4 w-4" />
        </ToolBtn>
      )}

      {tools.embeds && mode === 'full' && (
        <div className="relative">
          <ToolBtn
            title="Embed YouTube or Vimeo video"
            active={openPopover === 'video'}
            onClick={() => togglePopover('video')}
          >
            <Video className="h-4 w-4" />
          </ToolBtn>
          {openPopover === 'video' && (
            <div className="absolute top-9 right-0 z-40 w-72 rounded-xl border border-[#E4E7EC] bg-white p-3 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                YouTube or Vimeo URL
              </label>
              <input
                type="url"
                autoFocus
                value={videoInput}
                onChange={(e) => setVideoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyVideoEmbed();
                  }
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
              />
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={applyVideoEmbed}
                  className="rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Embed Video
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tools.blocks && mode === 'full' && (
        <>
          <ToolBtn
            title="Horizontal divider"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          >
            <Minus className="h-4 w-4" />
          </ToolBtn>
          <ToolBtn
            title="Print page break"
            onClick={() => editor.chain().focus().insertPageBreak().run()}
          >
            <SeparatorHorizontal className="h-4 w-4" />
          </ToolBtn>
        </>
      )}

      {/* 8. Symbols, Emoji & Date */}
      {tools.symbolsAndEmoji && mode === 'full' && (
        <>
          <Divider />
          <div className="relative">
            <ToolBtn
              title="Insert special character"
              active={openPopover === 'symbols'}
              onClick={() => togglePopover('symbols')}
            >
              <Omega className="h-4 w-4" />
            </ToolBtn>
            {openPopover === 'symbols' && (
              <div className="absolute top-9 right-0 z-40 w-64 rounded-xl border border-[#E4E7EC] bg-white p-2.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Special Symbols
                </p>
                <div className="grid grid-cols-8 gap-1">
                  {SPECIAL_SYMBOLS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => {
                        editor.chain().focus().insertContent(sym).run();
                        setOpenPopover(null);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-sm text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <ToolBtn
              title="Insert emoji"
              active={openPopover === 'emoji'}
              onClick={() => togglePopover('emoji')}
            >
              <Smile className="h-4 w-4" />
            </ToolBtn>
            {openPopover === 'emoji' && (
              <div className="absolute top-9 right-0 z-40 w-60 rounded-xl border border-[#E4E7EC] bg-white p-2.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Emoji
                </p>
                <div className="grid grid-cols-8 gap-1">
                  {EMOJI_ITEMS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        editor.chain().focus().insertContent(em).run();
                        setOpenPopover(null);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-base hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <ToolBtn
            title="Insert current date"
            onClick={() =>
              editor
                .chain()
                .focus()
                .insertContent(
                  new Date().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                )
                .run()
            }
          >
            <Calendar className="h-4 w-4" />
          </ToolBtn>
        </>
      )}

      {/* 9. Utilities (Right Aligned) */}
      {(tools.findAndReplace || tools.fullscreen) && (
        <div className="ml-auto flex items-center gap-0.5 pl-2">
          {tools.findAndReplace && !isMinimal && (
            <ToolBtn
              title="Find & Replace (Ctrl/Cmd+F)"
              active={showFindReplace}
              onClick={onToggleFindReplace}
            >
              <Search className="h-4 w-4" />
            </ToolBtn>
          )}
          {tools.fullscreen && (
            <ToolBtn
              title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen focus mode'}
              active={isFullscreen}
              onClick={onToggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </ToolBtn>
          )}
        </div>
      )}
    </div>
  );
};
