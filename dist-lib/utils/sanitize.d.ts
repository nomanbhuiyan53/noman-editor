/**
 * Validates hyperlink URLs and blocks unsafe schemes like javascript: or data:
 */
export declare function sanitizeLinkUrl(raw: string): string | null;
/**
 * Validates image src URLs (allows http/https, root-relative /src/assets, blob:, and safe data:image/*)
 */
export declare function sanitizeImageUrl(raw: string): string | null;
/**
 * Parses and allowlists YouTube or Vimeo URLs into safe embed iframe URLs.
 */
export declare function parseSafeVideoEmbedUrl(raw: string): string | null;
/**
 * Sanitizes rich text HTML for safe rendering in live previews or host apps.
 */
export declare function sanitizeHtml(html: string): string;
/**
 * Formats HTML with readable indentation for developer inspection & export.
 */
export declare function formatHtml(rawHtml: string): string;
/**
 * Converts editor HTML to clean GitHub-Flavored Markdown.
 */
export declare function htmlToMarkdown(html: string): string;
