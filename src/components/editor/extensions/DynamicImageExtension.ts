import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import type { DynamicImageAttributes } from '../types';
import { sanitizeImageUrl, sanitizeLinkUrl } from '../utils/sanitize';
import { DynamicImageView } from '../components/DynamicImageView';

export interface DynamicImageOptions {
  onImageUpload?: (file: File) => Promise<string>;
  onNotify?: (message: string, tone?: 'info' | 'success' | 'error') => void;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    dynamicImage: {
      insertDynamicImage: (
        attrs: Partial<DynamicImageAttributes> & { src: string }
      ) => ReturnType;
    };
  }
}

export const DynamicImageExtension = Node.create<DynamicImageOptions>({
  name: 'dynamicImage',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addOptions() {
    return {
      onImageUpload: undefined,
      onNotify: undefined,
    };
  },

  addAttributes() {
    return {
      src: {
        default: '',
        parseHTML: (el) => {
          const img = el.tagName === 'IMG' ? el : el.querySelector('img');
          return sanitizeImageUrl(img?.getAttribute('src') || '') || '';
        },
      },
      alt: {
        default: '',
        parseHTML: (el) => {
          const img = el.tagName === 'IMG' ? el : el.querySelector('img');
          return img?.getAttribute('alt') || '';
        },
      },
      title: {
        default: '',
        parseHTML: (el) => {
          const img = el.tagName === 'IMG' ? el : el.querySelector('img');
          return img?.getAttribute('title') || '';
        },
      },
      caption: {
        default: '',
        parseHTML: (el) => {
          if (el.tagName === 'FIGURE') {
            return (
              el.querySelector('figcaption')?.textContent?.trim() ||
              el.getAttribute('data-caption') ||
              ''
            );
          }
          return el.getAttribute('data-caption') || '';
        },
      },
      width: {
        default: '100%',
        parseHTML: (el) => {
          const img = el.querySelector('img') as HTMLElement | null;
          return (
            el.getAttribute('data-width') ||
            img?.style?.width ||
            (el as HTMLElement).style?.width ||
            '100%'
          );
        },
      },
      align: {
        default: 'center',
        parseHTML: (el) =>
          el.getAttribute('data-align') ||
          (el as HTMLElement).style?.textAlign ||
          'center',
      },
      radius: {
        default: 'md',
        parseHTML: (el) => el.getAttribute('data-radius') || 'md',
      },
      border: {
        default: false,
        parseHTML: (el) => el.getAttribute('data-border') === 'true',
      },
      href: {
        default: '',
        parseHTML: (el) => {
          const anchor = el.querySelector('a');
          return sanitizeLinkUrl(anchor?.getAttribute('href') || '') || '';
        },
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'figure[data-type="dynamic-image"]' },
      {
        tag: 'img[src]',
        getAttrs: (el) => {
          const img = el as HTMLElement;
          if (img.closest('figure[data-type="dynamic-image"]')) {
            return false;
          }
          const src = sanitizeImageUrl(img.getAttribute('src') || '');
          if (!src) return false;
          return {
            src,
            alt: img.getAttribute('alt') || '',
            title: img.getAttribute('title') || '',
          };
        },
      },
    ];
  },

  renderHTML({ node }) {
    const attrs = node.attrs as DynamicImageAttributes;
    const safeSrc = sanitizeImageUrl(attrs.src) || '';
    const safeHref = attrs.href ? sanitizeLinkUrl(attrs.href) : null;
    const align = attrs.align || 'center';
    const width = align === 'full' ? '100%' : attrs.width || '100%';
    const textAlign = align === 'left' ? 'left' : align === 'right' ? 'right' : 'center';

    const radiusMap: Record<string, string> = {
      none: '0px',
      sm: '6px',
      md: '12px',
      lg: '20px',
    };

    const imgStyle = [
      'display: inline-block',
      `width: ${width}`,
      'max-width: 100%',
      'height: auto',
      'box-sizing: border-box',
      `border-radius: ${radiusMap[attrs.radius] || '12px'}`,
      attrs.border ? 'border: 1px solid #CBD2DF; padding: 4px; background: #FFFFFF' : '',
    ]
      .filter(Boolean)
      .join('; ');

    const imgElement: any = [
      'img',
      {
        src: safeSrc,
        alt: attrs.alt || attrs.caption || 'Document image',
        title: attrs.title || undefined,
        referrerpolicy: 'no-referrer',
        style: imgStyle,
      },
    ];

    const mediaChild = safeHref
      ? [
          'a',
          {
            href: safeHref,
            target: '_blank',
            rel: 'noopener noreferrer',
            style: 'display: inline-block; max-width: 100%;',
          },
          imgElement,
        ]
      : imgElement;

    const children: any[] = [mediaChild];
    if (attrs.caption && attrs.caption.trim()) {
      children.push([
        'figcaption',
        {
          style: `display: block; margin-top: 6px; font-size: 13px; color: #64748b; text-align: ${textAlign};`,
        },
        attrs.caption.trim(),
      ]);
    }

    const figureStyle = [
      'display: block',
      'width: 100%',
      'max-width: 100%',
      'margin: 16px 0',
      `text-align: ${textAlign}`,
    ].join('; ');

    return [
      'figure',
      mergeAttributes({
        'data-type': 'dynamic-image',
        'data-align': align,
        'data-width': width,
        'data-radius': attrs.radius || 'md',
        'data-border': String(Boolean(attrs.border)),
        'data-caption': attrs.caption || '',
        style: figureStyle,
      }),
      ...children,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(DynamicImageView);
  },

  addCommands() {
    return {
      insertDynamicImage:
        (attrs) =>
        ({ commands }) => {
          const safeSrc = sanitizeImageUrl(attrs.src);
          if (!safeSrc) return false;
          return commands.insertContent([
            {
              type: this.name,
              attrs: {
                src: safeSrc,
                alt: attrs.alt || '',
                title: attrs.title || '',
                caption: attrs.caption || '',
                width: attrs.width || '85%',
                align: attrs.align || 'center',
                radius: attrs.radius || 'md',
                border: attrs.border ?? false,
                href: attrs.href ? sanitizeLinkUrl(attrs.href) || '' : '',
              },
            },
            { type: 'paragraph' },
          ]);
        },
    };
  },
});
