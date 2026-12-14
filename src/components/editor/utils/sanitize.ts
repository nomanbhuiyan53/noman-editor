import DOMPurify from 'dompurify';
import TurndownService from 'turndown';

const SAFE_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const SAFE_IMAGE_PROTOCOLS = new Set(['http:', 'https:', 'blob:']);

/**
 * Validates hyperlink URLs and blocks unsafe schemes like javascript: or data:
 */
export function sanitizeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Allow relative anchors or root-relative paths
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }

  // Automatically prepend https:// for bare domains like example.com
  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!SAFE_LINK_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Validates image src URLs (allows http/https, relative paths, blob:, and safe data:image/*)
 */
export function sanitizeImageUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject unsafe executable protocols explicitly
  if (/^(javascript|vbscript|file):/i.test(trimmed)) {
    return null;
  }

  // Safe base64 image data URLs (PNG, JPEG, GIF, WebP, AVIF, BMP, ICO)
  if (/^data:image\/(png|jpeg|jpg|gif|webp|avif|bmp|x-icon|vnd\.microsoft\.icon)(?:;[^,]*)?;base64,/i.test(trimmed)) {
    return trimmed.replace(/\s+/g, '');
  }

  // Root-relative or relative asset/upload paths (e.g. /uploads/a.jpg or uploads/a.jpg)
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!SAFE_IMAGE_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Parses and allowlists YouTube or Vimeo URLs into safe embed iframe URLs.
 */
export function parseSafeVideoEmbedUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[A-Za-z0-9_-]{6,15}$/.test(vParam)) {
      return `https://www.youtube-nocookie.com/embed/${vParam}`;
    }
    const embedMatch = parsed.pathname.match(/^\/(embed|shorts)\/([A-Za-z0-9_-]{6,15})/);
    if (embedMatch) {
      return `https://www.youtube-nocookie.com/embed/${embedMatch[2]}`;
    }
    return null;
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (id && /^[A-Za-z0-9_-]{6,15}$/.test(id)) {
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    return null;
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
    if (match) {
      return `https://player.vimeo.com/video/${match[1]}`;
    }
    return null;
  }

  return null;
}

const ALLOWED_IFRAME_PREFIXES = [
  'https://www.youtube-nocookie.com/embed/',
  'https://player.vimeo.com/video/',
];

let domPurifyHookInstalled = false;

function ensureDomPurifyHooks() {
  if (domPurifyHookInstalled) return;
  domPurifyHookInstalled = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.nodeName === 'IFRAME') {
      const src = node.getAttribute('src') || '';
      const allowed = ALLOWED_IFRAME_PREFIXES.some((prefix) => src.startsWith(prefix));
      if (!allowed) {
        node.parentNode?.removeChild(node);
      } else {
        node.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      }
    }
    if (node.nodeName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

/**
 * Sanitizes rich text HTML for safe rendering in live previews or host apps.
 */
export function sanitizeHtml(html: string): string {
  ensureDomPurifyHooks();
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_TAGS: ['figure', 'figcaption', 'details', 'summary', 'iframe', 'mark', 'sub', 'sup'],
    ADD_ATTR: [
      'target',
      'rel',
      'style',
      'class',
      'colspan',
      'rowspan',
      'colwidth',
      'data-type',
      'data-variant',
      'data-align',
      'data-radius',
      'data-border',
      'data-width',
      'data-checked',
      'data-indent',
      'data-title',
      'open',
      'allow',
      'allowfullscreen',
      'frameborder',
      'referrerpolicy',
      'title',
      'loading',
    ],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel|blob):|\/|#|data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,)/i,
    FORBID_TAGS: ['script', 'object', 'embed', 'form', 'style'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  });
}

/**
 * Formats HTML with readable indentation for developer inspection & export.
 */
export function formatHtml(rawHtml: string): string {
  const clean = sanitizeHtml(rawHtml).trim();
  if (!clean) return '';

  const tokens = clean
    .replace(/>\s+</g, '><')
    .replace(/(<[^/][^>]*>)/g, '\n$1')
    .replace(/(<\/[^>]+>)/g, '\n$1\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const voidTags = new Set(['img', 'br', 'hr', 'input', 'col', 'meta', 'link']);
  const inlineTags = new Set(['strong', 'em', 'u', 's', 'code', 'span', 'a', 'mark', 'sub', 'sup']);
  let indent = 0;
  const output: string[] = [];

  for (const token of tokens) {
    const closingMatch = token.match(/^<\/([a-zA-Z0-9-]+)/);
    const openingMatch = token.match(/^<([a-zA-Z0-9-]+)([^>]*)>/);

    if (closingMatch) {
      const tag = closingMatch[1].toLowerCase();
      if (!inlineTags.has(tag)) {
        indent = Math.max(0, indent - 1);
      }
      output.push(`${'  '.repeat(indent)}${token}`);
    } else if (openingMatch) {
      const tag = openingMatch[1].toLowerCase();
      const selfClosing = token.endsWith('/>') || voidTags.has(tag);
      output.push(`${'  '.repeat(indent)}${token}`);
      if (!selfClosing && !inlineTags.has(tag)) {
        indent += 1;
      }
    } else {
      output.push(`${'  '.repeat(indent)}${token}`);
    }
  }

  return output.join('\n');
}

/**
 * Converts editor HTML to clean GitHub-Flavored Markdown.
 */
export function htmlToMarkdown(html: string): string {
  const service = new TurndownService({
    headingStyle: 'atx',
    hr: '---',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
    strongDelimiter: '**',
  });

  // Strikethrough
  service.addRule('strikethrough', {
    filter: ['del', 's'],
    replacement: (content) => `~~${content}~~`,
  });

  // Highlight
  service.addRule('highlight', {
    filter: 'mark',
    replacement: (content) => `==${content}==`,
  });

  // Task list items
  service.addRule('taskListItem', {
    filter: (node) =>
      node.nodeName === 'LI' && node.getAttribute('data-type') === 'taskItem',
    replacement: (content, node) => {
      const el = node as HTMLElement;
      const checked = el.getAttribute('data-checked') === 'true';
      const cleaned = content.replace(/^\n+|\n+$/g, '').replace(/\n+/g, '\n  ');
      return `- [${checked ? 'x' : ' '}] ${cleaned}\n`;
    },
  });

  // Dynamic image figures with captions
  service.addRule('dynamicFigure', {
    filter: (node) =>
      node.nodeName === 'FIGURE' && node.getAttribute('data-type') === 'dynamic-image',
    replacement: (_content, node) => {
      const el = node as HTMLElement;
      const img = el.querySelector('img');
      const caption = el.querySelector('figcaption')?.textContent?.trim() || '';
      const src = img?.getAttribute('src') || '';
      const alt = img?.getAttribute('alt') || caption || 'Image';
      const mdImage = `![${alt}](${src})`;
      return caption ? `\n\n${mdImage}\n*${caption}*\n\n` : `\n\n${mdImage}\n\n`;
    },
  });

  // Fenced code blocks preserving language
  service.addRule('fencedCodeBlockWithLang', {
    filter: (node) =>
      node.nodeName === 'PRE' && Boolean(node.firstChild && node.firstChild.nodeName === 'CODE'),
    replacement: (_content, node) => {
      const codeNode = node.firstChild as HTMLElement;
      const className = codeNode.getAttribute('class') || '';
      const langMatch = className.match(/language-([a-zA-Z0-9_-]+)/);
      const lang = langMatch ? langMatch[1] : '';
      const code = codeNode.textContent || '';
      return `\n\n\`\`\`${lang}\n${code.replace(/\n$/, '')}\n\`\`\`\n\n`;
    },
  });

  // Tables (GFM)
  service.addRule('gfmTable', {
    filter: 'table',
    replacement: (_content, node) => {
      const table = node as HTMLTableElement;
      const rows = Array.from(table.querySelectorAll('tr'));
      if (rows.length === 0) return '';

      const matrix = rows.map((row) =>
        Array.from(row.querySelectorAll('th, td')).map((cell) =>
          (cell.textContent || '').trim().replace(/\|/g, '\\|').replace(/\n+/g, ' ')
        )
      );

      const colCount = Math.max(...matrix.map((r) => r.length), 1);
      const normalized = matrix.map((r) => {
        const copy = [...r];
        while (copy.length < colCount) copy.push('');
        return copy;
      });

      const header = `| ${normalized[0].join(' | ')} |`;
      const divider = `| ${normalized[0].map(() => '---').join(' | ')} |`;
      const body = normalized.slice(1).map((r) => `| ${r.join(' | ')} |`).join('\n');

      return `\n\n${header}\n${divider}${body ? `\n${body}` : ''}\n\n`;
    },
  });

  // Callout blocks
  service.addRule('callout', {
    filter: (node) =>
      node.nodeName === 'DIV' && node.getAttribute('data-type') === 'callout',
    replacement: (content, node) => {
      const el = node as HTMLElement;
      const variant = (el.getAttribute('data-variant') || 'note').toUpperCase();
      const lines = content
        .trim()
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
      return `\n\n> [!${variant}]\n${lines}\n\n`;
    },
  });

  // Page Break
  service.addRule('pageBreak', {
    filter: (node) =>
      node.nodeName === 'DIV' && node.getAttribute('data-type') === 'page-break',
    replacement: () => `\n\n<!-- pagebreak -->\n\n`,
  });

  return service.turndown(sanitizeHtml(html)).trim();
}
