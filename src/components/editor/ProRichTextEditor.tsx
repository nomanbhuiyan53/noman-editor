import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { EditorContent, ReactNodeViewRenderer, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import {
  TextStyle,
  Color,
  FontFamily,
  FontSize,
  LineHeight,
} from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import { Table, TableRow } from '@tiptap/extension-table';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Typography from '@tiptap/extension-typography';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { Upload } from 'lucide-react';

import {
  DEFAULT_ENABLED_TOOLS,
  type DocumentOutlineItem,
  type DocumentStats,
  type DynamicImageAttributes,
  type ProRichTextEditorHandle,
  type ProRichTextEditorProps,
} from './types';
import { DynamicImageExtension } from './extensions/DynamicImageExtension';
import {
  CalloutNode,
  IndentExtension,
  PageBreakNode,
  SearchAndReplaceExtension,
  TableCellExtended,
  TableHeaderExtended,
  ToggleBlockNode,
  VideoEmbedNode,
} from './extensions/CustomBlocks';
import { CodeBlockView } from './components/CodeBlockView';
import { Toolbar } from './components/Toolbar';
import { FindReplaceBar } from './components/FindReplaceBar';
import {
  SelectionBubbleMenu,
  SlashCommandMenu,
  TableContextBar,
} from './components/FloatingMenus';
import { ImageInsertModal } from './components/ImageInsertModal';
import { htmlToMarkdown, sanitizeHtml, sanitizeLinkUrl } from './utils/sanitize';

const lowlight = createLowlight(common);

async function defaultLocalImageUpload(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read local image'));
    reader.readAsDataURL(file);
  });
}

export const ProRichTextEditor = forwardRef<
  ProRichTextEditorHandle,
  ProRichTextEditorProps
>(function ProRichTextEditor(
  {
    initialContent = '',
    onChange,
    onChangeJSON,
    onChangeMarkdown,
    onStatsChange,
    onOutlineChange,
    onImageUpload,
    sampleGallery,
    toolbarMode = 'full',
    readOnly = false,
    placeholder = 'Write something extraordinary, or type "/" for commands...',
    maxCharacters = 0,
    enableSlashCommands = true,
    enableBubbleMenu = true,
    enabledTools,
    minHeight = '540px',
    stickyToolbar = false,
    stickyTopOffset = '0px',
    onNotify,
    className = '',
  },
  ref
) {
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const uploadHandlerRef = useRef(onImageUpload);
  uploadHandlerRef.current = onImageUpload;

  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  const [showImageModal, setShowImageModal] = useState(false);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [stats, setStats] = useState<DocumentStats>({
    words: 0,
    characters: 0,
    readingTimeMinutes: 1,
    images: 0,
    headings: 0,
  });

  const mergedTools = useMemo(
    () => ({ ...DEFAULT_ENABLED_TOOLS, ...enabledTools }),
    [enabledTools]
  );

  const performImageUpload = useCallback(async (file: File): Promise<string> => {
    setUploadingCount((c) => c + 1);
    try {
      const adapter = uploadHandlerRef.current || defaultLocalImageUpload;
      return await adapter(file);
    } finally {
      setUploadingCount((c) => Math.max(0, c - 1));
    }
  }, []);

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        codeBlock: false,
        link: false,
        underline: false,
        dropcursor: {
          color: '#2563EB',
          width: 3,
        },
      }),
      Underline,
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      LineHeight,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({
        types: ['heading', 'paragraph', 'blockquote'],
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        validate: (href) => Boolean(sanitizeLinkUrl(href)),
        HTMLAttributes: {
          rel: 'noopener noreferrer',
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'sk-table',
        },
      }),
      TableRow,
      TableHeaderExtended,
      TableCellExtended,
      TaskList,
      TaskItem.configure({ nested: true }),
      Subscript,
      Superscript,
      Typography,
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading') {
            return `Heading ${node.attrs.level}`;
          }
          return placeholder;
        },
      }),
      CharacterCount.configure({
        limit: maxCharacters > 0 ? maxCharacters : undefined,
      }),
      CodeBlockLowlight.extend({
        addNodeView() {
          return ReactNodeViewRenderer(CodeBlockView);
        },
      }).configure({
        lowlight,
      }),
      DynamicImageExtension.configure({
        onImageUpload: (file: File) => performImageUpload(file),
        onNotify: (msg, tone) => notifyRef.current?.(msg, tone),
      }),
      CalloutNode,
      ToggleBlockNode,
      VideoEmbedNode,
      PageBreakNode,
      IndentExtension,
      SearchAndReplaceExtension,
    ],
    // Rebuild schema only when maxCharacters or placeholder changes
    [maxCharacters, placeholder, performImageUpload]
  );

  const emitMetadata = useCallback(
    (ed: NonNullable<ReturnType<typeof useEditor>>) => {
      const words = ed.storage.characterCount?.words?.() ?? 0;
      const characters = ed.storage.characterCount?.characters?.() ?? 0;
      const outline: DocumentOutlineItem[] = [];
      let imageCount = 0;

      ed.state.doc.descendants((node, pos) => {
        if (node.type.name === 'dynamicImage') {
          imageCount += 1;
        } else if (node.type.name === 'heading') {
          const text = node.textContent.trim();
          if (text) {
            outline.push({
              id: `heading-${pos}`,
              level: Number(node.attrs.level || 1),
              text,
              pos,
            });
          }
        }
      });

      const nextStats: DocumentStats = {
        words,
        characters,
        readingTimeMinutes: Math.max(1, Math.ceil(words / 220)),
        images: imageCount,
        headings: outline.length,
      };

      setStats(nextStats);
      onStatsChange?.(nextStats);
      onOutlineChange?.(outline);
    },
    [onStatsChange, onOutlineChange]
  );

  const editor = useEditor({
    extensions,
    content: initialContent,
    editable: !readOnly,
    editorProps: {
      attributes: {
        class: 'sk-prose focus:outline-none',
      },
      handlePaste: (_view, event) => {
        if (readOnly) return false;
        const files = Array.from(event.clipboardData?.files || []).filter((f) =>
          f.type.startsWith('image/')
        );
        if (files.length === 0) return false;

        event.preventDefault();
        files.forEach(async (file) => {
          try {
            const src = await performImageUpload(file);
            editor?.chain().focus().insertDynamicImage({
              src,
              alt: file.name.replace(/\.[^.]+$/, '') || 'Pasted image',
              width: '80%',
              align: 'center',
            }).run();
            notifyRef.current?.('Pasted image uploaded and inserted', 'success');
          } catch (err) {
            notifyRef.current?.(
              err instanceof Error ? err.message : 'Failed to upload pasted image',
              'error'
            );
          }
        });
        return true;
      },
      handleDrop: (_view, event, _slice, moved) => {
        if (readOnly || moved) return false;
        const files = Array.from(event.dataTransfer?.files || []).filter((f) =>
          f.type.startsWith('image/')
        );
        if (files.length === 0) return false;

        event.preventDefault();
        setIsDraggingFile(false);
        files.forEach(async (file) => {
          try {
            const src = await performImageUpload(file);
            editor?.chain().focus().insertDynamicImage({
              src,
              alt: file.name.replace(/\.[^.]+$/, '') || 'Dropped image',
              width: '80%',
              align: 'center',
            }).run();
            notifyRef.current?.('Dropped image uploaded and inserted', 'success');
          } catch (err) {
            notifyRef.current?.(
              err instanceof Error ? err.message : 'Failed to upload dropped image',
              'error'
            );
          }
        });
        return true;
      },
    },
    onCreate: ({ editor: ed }) => {
      emitMetadata(ed);
      const html = ed.getHTML();
      onChange?.(html);
      onChangeJSON?.(ed.getJSON());
      onChangeMarkdown?.(htmlToMarkdown(html));
    },
    onUpdate: ({ editor: ed }) => {
      emitMetadata(ed);
      const html = ed.getHTML();
      onChange?.(html);
      onChangeJSON?.(ed.getJSON());
      onChangeMarkdown?.(htmlToMarkdown(html));
    },
  });

  // Sync readOnly changes cleanly
  useEffect(() => {
    if (editor && editor.isEditable === readOnly) {
      editor.setEditable(!readOnly);
    }
  }, [editor, readOnly]);

  // Global keyboard shortcuts (Ctrl/Cmd+F for Find & Replace, Esc for Fullscreen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f' && mergedTools.findAndReplace) {
        if (editor?.isFocused) {
          e.preventDefault();
          setShowFindReplace(true);
        }
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editor, isFullscreen, mergedTools.findAndReplace]);

  useImperativeHandle(
    ref,
    () => ({
      getHTML: () => editor?.getHTML() || '',
      getSanitizedHTML: () => sanitizeHtml(editor?.getHTML() || ''),
      getJSON: () => editor?.getJSON() || { type: 'doc', content: [] },
      getMarkdown: () => htmlToMarkdown(editor?.getHTML() || ''),
      setContent: (html: string) => {
        if (!editor) return;
        editor.commands.setContent(html, { emitUpdate: true });
        emitMetadata(editor);
      },
      clear: () => {
        editor?.chain().focus().clearContent(true).run();
      },
      focus: () => {
        editor?.commands.focus();
      },
      insertImage: (attrs: Partial<DynamicImageAttributes> & { src: string }) => {
        editor?.chain().focus().insertDynamicImage(attrs).run();
      },
      scrollToPos: (pos: number) => {
        if (!editor) return;
        try {
          editor.commands.setTextSelection(pos + 1);
          const dom = editor.view.domAtPos(pos + 1).node;
          const el = dom instanceof Element ? dom : dom.parentElement;
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch {
          // Ignore invalid pos
        }
      },
    }),
    [editor, emitMetadata]
  );

  if (!editor) {
    return (
      <div className="h-[540px] w-full animate-pulse rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723]" />
    );
  }

  const charRatio = maxCharacters > 0 ? Math.min(100, (stats.characters / maxCharacters) * 100) : 0;

  return (
    <div
      className={`noman-editor-root flex flex-col overflow-hidden rounded-xl border border-[#E4E7EC] bg-white dark:border-[#232B3D] dark:bg-[#121723] ${
        isFullscreen ? 'fixed inset-0 z-[9990] rounded-none border-0' : ''
      } ${className}`}
      onDragEnter={(e) => {
        if (!readOnly && Array.from(e.dataTransfer.types).includes('Files')) {
          setIsDraggingFile(true);
        }
      }}
      onDragOver={(e) => {
        if (!readOnly && Array.from(e.dataTransfer.types).includes('Files')) {
          e.preventDefault();
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) {
          setIsDraggingFile(false);
        }
      }}
      onDrop={() => setIsDraggingFile(false)}
    >
      {/* Primary All-Tools Ribbon Toolbar */}
      <Toolbar
        editor={editor}
        mode={toolbarMode}
        tools={mergedTools}
        isFullscreen={isFullscreen}
        showFindReplace={showFindReplace}
        stickyToolbar={stickyToolbar}
        stickyTopOffset={stickyTopOffset}
        onToggleFullscreen={() => setIsFullscreen((v) => !v)}
        onToggleFindReplace={() => setShowFindReplace((v) => !v)}
        onOpenImageModal={() => setShowImageModal(true)}
        onNotify={onNotify}
      />

      {/* Contextual Table Bar */}
      <TableContextBar editor={editor} />

      {/* Find & Replace Bar */}
      {showFindReplace && (
        <FindReplaceBar
          editor={editor}
          onClose={() => setShowFindReplace(false)}
        />
      )}

      {/* Main Editable Sheet */}
      <div
        ref={canvasWrapRef}
        className={`relative flex-1 overflow-y-auto px-6 py-7 sm:px-10 sm:py-9 ${
          isFullscreen ? 'mx-auto w-full max-w-4xl' : ''
        }`}
        style={{ minHeight: isFullscreen ? undefined : minHeight }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !readOnly) {
            editor.commands.focus('end');
          }
        }}
      >
        {/* Selection Bubble Menu */}
        {enableBubbleMenu && !readOnly && (
          <SelectionBubbleMenu editor={editor} containerRef={canvasWrapRef} />
        )}

        {/* Slash Command Palette */}
        <SlashCommandMenu
          editor={editor}
          containerRef={canvasWrapRef}
          enabled={enableSlashCommands && !readOnly}
          onOpenImageModal={() => setShowImageModal(true)}
        />

        <EditorContent editor={editor} />

        {/* File Drag-and-Drop Overlay */}
        {isDraggingFile && !readOnly && (
          <div className="pointer-events-none absolute inset-3 z-40 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#2563EB] bg-blue-50/85 backdrop-blur-[1px] dark:bg-blue-950/75">
            <Upload className="mb-2 h-8 w-8 text-[#2563EB]" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Drop image anywhere to upload &amp; insert
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Supports resize, crop, alignment, and editable captions
            </p>
          </div>
        )}
      </div>

      {/* Quiet Tabular Footer (Zero Pills, Pure Typographic Separators) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7EC] bg-[#F7F8FA] px-4 py-2 text-xs text-slate-500 dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
          <span>{stats.words.toLocaleString()} words</span>
          <span aria-hidden="true">·</span>
          <span>
            {stats.characters.toLocaleString()}
            {maxCharacters > 0 ? ` / ${maxCharacters.toLocaleString()}` : ''} chars
          </span>
          <span aria-hidden="true">·</span>
          <span>{stats.readingTimeMinutes} min read</span>
          <span aria-hidden="true">·</span>
          <span>
            {stats.images} {stats.images === 1 ? 'image' : 'images'}
          </span>
          {uploadingCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-sans font-medium text-[#2563EB] dark:text-blue-400">
                Uploading {uploadingCount} {uploadingCount === 1 ? 'file' : 'files'}...
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          {maxCharacters > 0 && (
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full transition-all ${
                    charRatio >= 95
                      ? 'bg-red-500'
                      : charRatio >= 80
                        ? 'bg-amber-500'
                        : 'bg-[#2563EB]'
                  }`}
                  style={{ width: `${charRatio}%` }}
                />
              </div>
            </div>
          )}
          <span>
            {readOnly
              ? 'Read-only preview'
              : enableSlashCommands
                ? 'Type / for commands · Drag or paste images'
                : 'Drag or paste images'}
          </span>
        </div>
      </div>

      {/* Dynamic Image Insertion Modal */}
      {showImageModal && (
        <ImageInsertModal
          sampleGallery={sampleGallery}
          onClose={() => setShowImageModal(false)}
          onUploadFile={performImageUpload}
          onInsert={(attrs) => {
            const ok = editor.chain().focus().insertDynamicImage(attrs).run();
            if (ok) {
              notifyRef.current?.('Dynamic image inserted', 'success');
            }
            return ok;
          }}
        />
      )}
    </div>
  );
});
