import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { NodeSelection } from '@tiptap/pm/state';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Crop,
  Square,
  Frame,
  Link2,
  Eye,
  Upload,
  Trash2,
  ImageOff,
  X,
  Check,
  GripVertical,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import type { DynamicImageAttributes, ImageAlign, ImageRadius } from '../types';
import { sanitizeLinkUrl } from '../utils/sanitize';
import { ImageCropModal } from './ImageCropModal';

const RADIUS_CLASS: Record<ImageRadius, string> = {
  none: 'rounded-none',
  sm: 'rounded-md',
  md: 'rounded-xl',
  lg: 'rounded-2xl',
};

const WIDTH_PRESETS = ['25%', '50%', '75%', '100%'];

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const DynamicImageView: React.FC<NodeViewProps> = ({
  node,
  updateAttributes,
  selected,
  editor,
  deleteNode,
  extension,
  getPos,
}) => {
  const attrs = node.attrs as DynamicImageAttributes;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [isResizing, setIsResizing] = useState(false);
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const [liveWidth, setLiveWidth] = useState<string | null>(null);
  const [livePx, setLivePx] = useState<number | null>(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);
  const [showMetaPopover, setShowMetaPopover] = useState(false);
  const [metaAlt, setMetaAlt] = useState(attrs.alt || '');
  const [metaHref, setMetaHref] = useState(attrs.href || '');
  const [metaError, setMetaError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isEditable = editor.isEditable;
  const effectiveWidth = attrs.align === 'full' ? '100%' : liveWidth || attrs.width || '85%';

  const moveBlock = (direction: 'up' | 'down') => {
    if (!isEditable || typeof getPos !== 'function') return;
    const pos = getPos();
    if (typeof pos !== 'number') return;

    const { state, view } = editor;
    const $pos = state.doc.resolve(pos);
    const parent = $pos.parent;
    const index = $pos.index();

    if (direction === 'up') {
      if (index === 0) return;
      const prevNode = parent.child(index - 1);
      const prevPos = pos - prevNode.nodeSize;
      const tr = state.tr
        .delete(pos, pos + node.nodeSize)
        .insert(prevPos, node);
      tr.setSelection(NodeSelection.create(tr.doc, prevPos));
      view.dispatch(tr.scrollIntoView());
      view.focus();
    } else {
      if (index >= parent.childCount - 1) return;
      const nextNode = parent.child(index + 1);
      const insertPos = pos + nextNode.nodeSize;
      const tr = state.tr
        .delete(pos, pos + node.nodeSize)
        .insert(insertPos, node);
      tr.setSelection(NodeSelection.create(tr.doc, insertPos));
      view.dispatch(tr.scrollIntoView());
      view.focus();
    }
  };

  const uploadHandler = async (file: File) => {
    setIsUploading(true);
    try {
      const customUpload = extension.options?.onImageUpload as
        | ((f: File) => Promise<string>)
        | undefined;
      const url = customUpload ? await customUpload(file) : await fileToDataUrl(file);
      setImageError(false);
      updateAttributes({ src: url });
      extension.options?.onNotify?.('Image updated successfully', 'success');
    } catch (err) {
      extension.options?.onNotify?.(
        err instanceof Error ? err.message : 'Image upload failed',
        'error'
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Pointer drag resizing (horizontal & corner handles)
  const startResize = (direction: 'left' | 'right', e: React.PointerEvent) => {
    if (!isEditable) return;
    e.preventDefault();
    e.stopPropagation();

    const figureEl = containerRef.current;
    const editorEl = editor.view.dom as HTMLElement;
    if (!figureEl || !editorEl) return;

    const startX = e.clientX;
    const startWidthPx = figureEl.getBoundingClientRect().width;
    const parentWidthPx = Math.max(240, editorEl.clientWidth - 48);

    setIsResizing(true);
    setLivePx(Math.round(startWidthPx));

    const onMove = (moveEvent: PointerEvent) => {
      const delta = direction === 'right' ? moveEvent.clientX - startX : startX - moveEvent.clientX;
      const nextPx = Math.max(120, Math.min(parentWidthPx, startWidthPx + delta));
      const pct = Math.max(15, Math.min(100, Math.round((nextPx / parentWidthPx) * 100)));
      setLivePx(Math.round(nextPx));
      setLiveWidth(`${pct}%`);
    };

    const onUp = (upEvent: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      const delta = direction === 'right' ? upEvent.clientX - startX : startX - upEvent.clientX;
      const finalPx = Math.max(120, Math.min(parentWidthPx, startWidthPx + delta));
      const finalPct = Math.max(15, Math.min(100, Math.round((finalPx / parentWidthPx) * 100)));
      setIsResizing(false);
      setLiveWidth(null);
      setLivePx(null);
      updateAttributes({
        width: `${finalPct}%`,
        align: attrs.align === 'full' ? 'center' : attrs.align,
      });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const setAlignment = (align: ImageAlign) => {
    updateAttributes({
      align,
      width: align === 'full' ? '100%' : attrs.width === '100%' && align !== 'center' ? '60%' : attrs.width,
    });
  };

  const cycleRadius = () => {
    const order: ImageRadius[] = ['none', 'sm', 'md', 'lg'];
    const next = order[(order.indexOf(attrs.radius || 'md') + 1) % order.length];
    updateAttributes({ radius: next });
  };

  const handleSaveMeta = () => {
    setMetaError(null);
    if (metaHref.trim()) {
      const safe = sanitizeLinkUrl(metaHref);
      if (!safe) {
        setMetaError('Enter a valid http:// or https:// URL');
        return;
      }
      updateAttributes({ alt: metaAlt.trim(), href: safe });
    } else {
      updateAttributes({ alt: metaAlt.trim(), href: '' });
    }
    setShowMetaPopover(false);
  };

  const innerAlignStyle: React.CSSProperties =
    attrs.align === 'left'
      ? { width: effectiveWidth, maxWidth: '100%', marginLeft: 0, marginRight: 'auto' }
      : attrs.align === 'right'
        ? { width: effectiveWidth, maxWidth: '100%', marginLeft: 'auto', marginRight: 0 }
        : attrs.align === 'full'
          ? { width: '100%', maxWidth: '100%', marginLeft: 0, marginRight: 0 }
          : { width: effectiveWidth, maxWidth: '100%', marginLeft: 'auto', marginRight: 'auto' };

  return (
    <>
      <NodeViewWrapper
        as="figure"
        data-type="dynamic-image"
        data-align={attrs.align}
        className={`group relative my-5 block w-full select-none transition-opacity ${
          isDraggingNode ? 'opacity-45' : ''
        }`}
        style={{ width: '100%', maxWidth: '100%' }}
      >
        {/* Floating Contextual Media Toolbar — anchored to full-width wrapper so it NEVER clips */}
        {selected && isEditable && (
          <div
            contentEditable={false}
            className="no-print mb-2 flex w-full justify-center"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-xl border border-[#E4E7EC] bg-white/95 p-1 shadow-lg backdrop-blur-xs dark:border-[#232B3D] dark:bg-[#171E2E]/95">
              {/* Quick Reorder Up / Down */}
              <button
                type="button"
                title="Move image up"
                onClick={() => moveBlock('up')}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Move image down"
                onClick={() => moveBlock('down')}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>

              <div className="mx-1 h-4 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" />

              {/* Alignment Controls (Left / Center / Right / Full) */}
              {(
                [
                  { id: 'left', icon: AlignLeft, label: 'Align left' },
                  { id: 'center', icon: AlignCenter, label: 'Align center' },
                  { id: 'right', icon: AlignRight, label: 'Align right' },
                  { id: 'full', icon: Maximize2, label: 'Full width' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = attrs.align === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => setAlignment(item.id)}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}

              <div className="mx-1 h-4 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" />

              {/* Quick Width Presets */}
              {WIDTH_PRESETS.map((preset) => {
                const active = attrs.width === preset && attrs.align !== 'full';
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      updateAttributes({
                        width: preset,
                        align: attrs.align === 'full' ? 'center' : attrs.align,
                      })
                    }
                    className={`h-7 shrink-0 whitespace-nowrap rounded-lg px-2 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                      active
                        ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}

              <div className="mx-1 h-4 w-px shrink-0 bg-[#E4E7EC] dark:bg-[#232B3D]" />

              {/* Crop & Transform Studio */}
              <button
                type="button"
                title="Crop, rotate & flip"
                onClick={() => setShowCropModal(true)}
                className="flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Crop className="h-3.5 w-3.5" />
                Crop
              </button>

              {/* Corner Radius */}
              <button
                type="button"
                title={`Corner radius: ${attrs.radius || 'md'}`}
                onClick={cycleRadius}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Square className="h-3.5 w-3.5" />
              </button>

              {/* Frame Border */}
              <button
                type="button"
                title="Toggle subtle frame border"
                onClick={() => updateAttributes({ border: !attrs.border })}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  attrs.border
                    ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Frame className="h-3.5 w-3.5" />
              </button>

              {/* Alt Text & Link */}
              <button
                type="button"
                title="Edit alt text & image link"
                onClick={() => {
                  setMetaAlt(attrs.alt || '');
                  setMetaHref(attrs.href || '');
                  setMetaError(null);
                  setShowMetaPopover((v) => !v);
                }}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  showMetaPopover || attrs.href
                    ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
              </button>

              {/* Lightbox Preview */}
              <button
                type="button"
                title="Inspect fullscreen"
                onClick={() => setShowLightbox(true)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>

              {/* Replace Image */}
              <button
                type="button"
                title="Replace image file"
                onClick={() => replaceInputRef.current?.click()}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Upload className="h-3.5 w-3.5" />
              </button>

              {/* Delete */}
              <button
                type="button"
                title="Delete image"
                onClick={deleteNode}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/20 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Inner Aligned Image + Caption Container */}
        <div style={innerAlignStyle}>
          <div
            ref={containerRef}
            className={`relative transition-shadow ${
              selected && isEditable
                ? 'ring-2 ring-[#2563EB] ring-offset-2 ring-offset-white dark:ring-offset-[#121723]'
                : ''
            } ${RADIUS_CLASS[attrs.radius || 'md']}`}
          >

          {/* Alt Text & Link Popover */}
          {showMetaPopover && selected && isEditable && (
            <div
              contentEditable={false}
              onMouseDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveMeta();
                } else if (e.key === 'Escape') {
                  setShowMetaPopover(false);
                }
              }}
              className="no-print absolute top-2 left-1/2 z-30 w-72 -translate-x-1/2 rounded-xl border border-[#E4E7EC] bg-white p-3.5 shadow-xl dark:border-[#232B3D] dark:bg-[#171E2E]"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Image Metadata &amp; Link
                </span>
                <button
                  type="button"
                  onClick={() => setShowMetaPopover(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Alt text (accessibility &amp; SEO)
                  </label>
                  <input
                    type="text"
                    value={metaAlt}
                    onChange={(e) => setMetaAlt(e.target.value)}
                    placeholder="Describe this image..."
                    className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Click-through URL (optional)
                  </label>
                  <input
                    type="text"
                    value={metaHref}
                    onChange={(e) => setMetaHref(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-100"
                  />
                </div>
                {metaError && <p className="text-[11px] text-red-500">{metaError}</p>}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowMetaPopover(false)}
                    className="rounded-lg px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveMeta}
                    className="flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    <Check className="h-3 w-3" />
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Hidden replace file input */}
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadHandler(file);
              e.target.value = '';
            }}
          />

          {/* Image Surface or Resilient Fallback (Draggable via Tiptap data-drag-handle) */}
          <div
            data-drag-handle={isEditable && !isResizing ? '' : undefined}
            draggable={isEditable && !isResizing}
            onDragStart={() => setIsDraggingNode(true)}
            onDragEnd={() => setIsDraggingNode(false)}
            onDoubleClick={() => {
              if (!imageError && attrs.src) setShowLightbox(true);
            }}
            className={`relative overflow-hidden ${RADIUS_CLASS[attrs.radius || 'md']} ${
              isEditable && !isResizing ? 'cursor-grab active:cursor-grabbing' : ''
            } ${
              attrs.border
                ? 'border border-[#CBD2DF] bg-white p-1.5 dark:border-[#33415C] dark:bg-[#171E2E]'
                : ''
            }`}
          >
            {/* Dedicated Visible Drag Grip Indicator (top-left, clear of resize bar) */}
            {isEditable && !imageError && attrs.src && (
              <div
                data-drag-handle=""
                draggable
                contentEditable={false}
                title="Drag to move image"
                className={`no-print absolute top-2 left-5 z-20 flex h-7 items-center gap-1 rounded-lg border border-white/20 bg-slate-900/75 px-2 text-[11px] font-medium text-white shadow-sm backdrop-blur-xs transition-opacity cursor-grab active:cursor-grabbing ${
                  selected || isDraggingNode
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-95'
                }`}
              >
                <GripVertical className="h-3.5 w-3.5" />
                <span>Move</span>
              </div>
            )}

            {imageError || !attrs.src ? (
              <div className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-lg bg-[#F1F3F7] p-6 text-center dark:bg-[#171E2E]">
                <ImageOff className="h-7 w-7 text-slate-400" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {attrs.alt || 'Image unavailable'}
                </p>
                {isEditable && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => replaceInputRef.current?.click()}
                    className="mt-1 rounded-lg border border-[#E4E7EC] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:bg-[#121723] dark:text-slate-200"
                  >
                    Replace Image
                  </button>
                )}
              </div>
            ) : (
              <img
                src={attrs.src}
                alt={attrs.alt || attrs.caption || 'Inserted document image'}
                title={attrs.title || undefined}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className={`pointer-events-none block h-auto w-full select-none object-cover ${RADIUS_CLASS[attrs.radius || 'md']}`}
                draggable={false}
              />
            )}

            {/* Uploading Overlay */}
            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[1px]">
                <div className="rounded-lg bg-slate-900/90 px-3.5 py-2 text-xs font-medium text-white shadow">
                  Uploading image...
                </div>
              </div>
            )}

            {/* Live Dimension Readout during Drag Resize */}
            {isResizing && (
              <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-md bg-slate-900/85 px-2 py-1 font-mono text-[11px] font-medium tabular-nums text-white shadow">
                {liveWidth || attrs.width} · {livePx}px
              </div>
            )}
          </div>

          {/* Interactive Drag Resize Handles (Left, Right, Bottom-Right) */}
          {isEditable && (
            <>
              <div
                contentEditable={false}
                draggable={false}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => startResize('left', e)}
                title="Drag to resize"
                className={`no-print absolute top-1/2 left-1.5 z-20 h-10 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full bg-[#2563EB] shadow transition-opacity ${
                  selected || isResizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
                }`}
              />
              <div
                contentEditable={false}
                draggable={false}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => startResize('right', e)}
                title="Drag to resize"
                className={`no-print absolute top-1/2 right-1.5 z-20 h-10 w-1.5 -translate-y-1/2 cursor-ew-resize rounded-full bg-[#2563EB] shadow transition-opacity ${
                  selected || isResizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
                }`}
              />
              <div
                contentEditable={false}
                draggable={false}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => startResize('right', e)}
                title="Drag corner to resize"
                className={`no-print absolute right-1.5 bottom-1.5 z-20 h-3.5 w-3.5 cursor-nwse-resize rounded-sm border-2 border-white bg-[#2563EB] shadow transition-opacity ${
                  selected || isResizing ? 'opacity-100' : 'opacity-0 group-hover:opacity-90'
                }`}
              />
            </>
          )}
          </div>

          {/* Inline Editable Figure Caption */}
          {(isEditable || attrs.caption) && (
            <figcaption
              contentEditable={false}
              onMouseDown={(e) => e.stopPropagation()}
              className="mt-2"
            >
              {isEditable ? (
                <input
                  type="text"
                  value={attrs.caption || ''}
                  onChange={(e) => updateAttributes({ caption: e.target.value })}
                  placeholder="Add a caption..."
                  style={{ border: 'none', boxShadow: 'none', background: 'transparent', padding: '2px 4px' }}
                  className="w-full border-0 bg-transparent text-center text-xs text-slate-500 shadow-none outline-none placeholder:text-slate-400/70 focus:text-slate-800 dark:text-slate-400 dark:focus:text-slate-200"
                />
              ) : (
                <span className="block text-center text-xs text-slate-500 dark:text-slate-400">
                  {attrs.caption}
                </span>
              )}
            </figcaption>
          )}
        </div>
      </NodeViewWrapper>

      {/* Crop & Transform Studio Modal */}
      {showCropModal && attrs.src && (
        <ImageCropModal
          src={attrs.src}
          onClose={() => setShowCropModal(false)}
          onApply={uploadHandler}
        />
      )}

      {/* Fullscreen Lightbox Modal */}
      {showLightbox &&
        attrs.src &&
        (typeof document !== 'undefined'
          ? createPortal(
              <div
                className="noman-editor-portal fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/88 p-6 backdrop-blur-xs"
                onClick={() => setShowLightbox(false)}
                role="dialog"
                aria-modal="true"
                aria-label="Image preview"
              >
                <button
                  type="button"
                  onClick={() => setShowLightbox(false)}
                  className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                  aria-label="Close preview"
                >
                  <X className="h-5 w-5" />
                </button>
                <img
                  src={attrs.src}
                  alt={attrs.alt || attrs.caption || 'Preview'}
                  referrerPolicy="no-referrer"
                  className="max-h-[82vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                />
                {attrs.caption && (
                  <p className="mt-4 max-w-2xl text-center text-sm text-slate-200">
                    {attrs.caption}
                  </p>
                )}
              </div>,
              document.body
            )
          : null)}
    </>
  );
};
