import type { JSONContent } from '@tiptap/react';

export type ThemeMode = 'light' | 'dark';
export type ToolbarMode = 'full' | 'compact' | 'minimal';
export type ImageAlign = 'left' | 'center' | 'right' | 'full';
export type ImageRadius = 'none' | 'sm' | 'md' | 'lg';
export type CalloutVariant = 'info' | 'tip' | 'warning' | 'note';

export interface DynamicImageAttributes {
  src: string;
  alt: string;
  title: string;
  caption: string;
  width: string;
  align: ImageAlign;
  radius: ImageRadius;
  border: boolean;
  href: string;
}

export interface SampleImageAsset {
  id: string;
  title: string;
  caption: string;
  alt: string;
  src: string;
  category: string;
}

export interface EnabledToolsConfig {
  history: boolean;
  typography: boolean;
  formatting: boolean;
  colors: boolean;
  alignment: boolean;
  lists: boolean;
  links: boolean;
  images: boolean;
  tables: boolean;
  codeBlocks: boolean;
  blocks: boolean;
  embeds: boolean;
  symbolsAndEmoji: boolean;
  findAndReplace: boolean;
  fullscreen: boolean;
}

export const DEFAULT_ENABLED_TOOLS: EnabledToolsConfig = {
  history: true,
  typography: true,
  formatting: true,
  colors: true,
  alignment: true,
  lists: true,
  links: true,
  images: true,
  tables: true,
  codeBlocks: true,
  blocks: true,
  embeds: true,
  symbolsAndEmoji: true,
  findAndReplace: true,
  fullscreen: true,
};

export interface DocumentOutlineItem {
  id: string;
  level: number;
  text: string;
  pos: number;
}

export interface DocumentStats {
  words: number;
  characters: number;
  readingTimeMinutes: number;
  images: number;
  headings: number;
}

export interface ProRichTextEditorHandle {
  getHTML: () => string;
  getSanitizedHTML: () => string;
  getJSON: () => JSONContent;
  getMarkdown: () => string;
  setContent: (html: string) => void;
  clear: () => void;
  focus: () => void;
  insertImage: (attrs: Partial<DynamicImageAttributes> & { src: string }) => void;
  scrollToPos: (pos: number) => void;
}

export interface ProRichTextEditorProps {
  /** Initial HTML content (uncontrolled) or synced content */
  initialContent?: string;
  /** Fires whenever document HTML changes */
  onChange?: (html: string) => void;
  /** Fires with ProseMirror JSON AST on change */
  onChangeJSON?: (json: JSONContent) => void;
  /** Fires with GitHub-Flavored Markdown on change */
  onChangeMarkdown?: (markdown: string) => void;
  /** Fires with live document stats */
  onStatsChange?: (stats: DocumentStats) => void;
  /** Fires with live heading outline items */
  onOutlineChange?: (outline: DocumentOutlineItem[]) => void;
  /** Custom async image upload adapter (S3, Cloudinary, API). Defaults to local DataURL. */
  onImageUpload?: (file: File) => Promise<string>;
  /** Optional sample gallery items displayed inside the image insertion modal */
  sampleGallery?: SampleImageAsset[];
  /** Visual toolbar density */
  toolbarMode?: ToolbarMode;
  /** Lock document editing */
  readOnly?: boolean;
  /** Placeholder text when empty */
  placeholder?: string;
  /** Optional character limit (0 or undefined = unlimited) */
  maxCharacters?: number;
  /** Enable keyboard `/` slash command palette */
  enableSlashCommands?: boolean;
  /** Enable floating formatting bubble menu on text selection */
  enableBubbleMenu?: boolean;
  /** Granular tool visibility toggles */
  enabledTools?: Partial<EnabledToolsConfig>;
  /** Minimum canvas height CSS value */
  minHeight?: string;
  /** Pin the toolbar to the top of the scroll container (default false to avoid overlapping host headers) */
  stickyToolbar?: boolean;
  /** CSS top offset when stickyToolbar is enabled (e.g. '64px') */
  stickyTopOffset?: string;
  /** Optional callback for user feedback toasts */
  onNotify?: (message: string, tone?: 'info' | 'success' | 'error') => void;
  /** Additional wrapper class */
  className?: string;
}
