import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Check,
  RefreshCw,
} from 'lucide-react';

interface CropRect {
  x: number; // 0..1 normalized
  y: number;
  w: number;
  h: number;
}

interface ImageCropModalProps {
  src: string;
  onClose: () => void;
  onApply: (file: File) => Promise<void> | void;
}

type AspectPreset = {
  label: string;
  ratio: number | null; // width / height
};

const ASPECT_PRESETS: AspectPreset[] = [
  { label: 'Free', ratio: null },
  { label: '16:9', ratio: 16 / 9 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '1:1', ratio: 1 },
  { label: '3:4', ratio: 3 / 4 },
];

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  src,
  onClose,
  onApply,
}) => {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspect, setAspect] = useState<number | null>(null);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [isApplying, setIsApplying] = useState(false);

  const [crop, setCrop] = useState<CropRect>({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
  const [transformedDims, setTransformedDims] = useState({ width: 0, height: 0 });

  const dragModeRef = useRef<{
    type: 'move' | 'nw' | 'ne' | 'sw' | 'se';
    startX: number;
    startY: number;
    startCrop: CropRect;
  } | null>(null);

  // Load source image safely
  useEffect(() => {
    setLoadError(null);
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      setLoadedImage(img);
    };
    img.onerror = () => {
      setLoadError(
        'This external image host restricts cross-origin pixel access for cropping. Upload a local file or use an image with CORS enabled.'
      );
    };
    img.src = src;
  }, [src]);

  // Redraw transformed preview canvas whenever image / rotation / flip changes
  useEffect(() => {
    if (!loadedImage || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const swap = rotation % 180 !== 0;
    const natW = swap ? loadedImage.naturalHeight : loadedImage.naturalWidth;
    const natH = swap ? loadedImage.naturalWidth : loadedImage.naturalHeight;
    setTransformedDims({ width: natW, height: natH });

    const maxPreview = 780;
    const scale = Math.min(1, maxPreview / Math.max(natW, natH));
    canvas.width = Math.max(1, Math.round(natW * scale));
    canvas.height = Math.max(1, Math.round(natH * scale));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    const drawW = loadedImage.naturalWidth * scale;
    const drawH = loadedImage.naturalHeight * scale;
    ctx.drawImage(loadedImage, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }, [loadedImage, rotation, flipH, flipV]);

  // Apply aspect ratio lock immediately when preset selected
  const handleAspectSelect = (ratio: number | null) => {
    setAspect(ratio);
    if (!ratio || !transformedDims.width || !transformedDims.height) return;

    const imgRatio = transformedDims.width / transformedDims.height;
    let w = 0.8;
    let h = (w * imgRatio) / ratio;
    if (h > 0.85) {
      h = 0.85;
      w = (h * ratio) / imgRatio;
    }
    w = Math.min(0.95, Math.max(0.15, w));
    h = Math.min(0.95, Math.max(0.15, h));
    setCrop({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      w,
      h,
    });
  };

  // Pointer drag handling for move & corner resize
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragModeRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;

      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dx = (e.clientX - drag.startX) / rect.width;
      const dy = (e.clientY - drag.startY) / rect.height;
      const s = drag.startCrop;
      const minSize = 0.08;
      const imgRatio =
        transformedDims.width && transformedDims.height
          ? transformedDims.width / transformedDims.height
          : 1;

      if (drag.type === 'move') {
        const nx = Math.max(0, Math.min(1 - s.w, s.x + dx));
        const ny = Math.max(0, Math.min(1 - s.h, s.y + dy));
        setCrop({ ...s, x: nx, y: ny });
        return;
      }

      let x = s.x;
      let y = s.y;
      let w = s.w;
      let h = s.h;

      if (drag.type === 'se') {
        w = Math.max(minSize, Math.min(1 - s.x, s.w + dx));
        h = aspect ? (w * imgRatio) / aspect : Math.max(minSize, Math.min(1 - s.y, s.h + dy));
        if (s.y + h > 1) {
          h = 1 - s.y;
          if (aspect) w = (h * aspect) / imgRatio;
        }
      } else if (drag.type === 'sw') {
        const maxLeft = s.x + s.w - minSize;
        x = Math.max(0, Math.min(maxLeft, s.x + dx));
        w = s.x + s.w - x;
        h = aspect ? (w * imgRatio) / aspect : Math.max(minSize, Math.min(1 - s.y, s.h + dy));
        if (s.y + h > 1) {
          h = 1 - s.y;
          if (aspect) {
            w = (h * aspect) / imgRatio;
            x = s.x + s.w - w;
          }
        }
      } else if (drag.type === 'ne') {
        w = Math.max(minSize, Math.min(1 - s.x, s.w + dx));
        if (aspect) {
          h = (w * imgRatio) / aspect;
          y = s.y + s.h - h;
          if (y < 0) {
            y = 0;
            h = s.y + s.h;
            w = (h * aspect) / imgRatio;
          }
        } else {
          const maxTop = s.y + s.h - minSize;
          y = Math.max(0, Math.min(maxTop, s.y + dy));
          h = s.y + s.h - y;
        }
      } else if (drag.type === 'nw') {
        const maxLeft = s.x + s.w - minSize;
        x = Math.max(0, Math.min(maxLeft, s.x + dx));
        w = s.x + s.w - x;
        if (aspect) {
          h = (w * imgRatio) / aspect;
          y = s.y + s.h - h;
          if (y < 0) {
            y = 0;
            h = s.y + s.h;
            w = (h * aspect) / imgRatio;
            x = s.x + s.w - w;
          }
        } else {
          const maxTop = s.y + s.h - minSize;
          y = Math.max(0, Math.min(maxTop, s.y + dy));
          h = s.y + s.h - y;
        }
      }

      setCrop({
        x: Math.max(0, x),
        y: Math.max(0, y),
        w: Math.max(minSize, Math.min(1 - Math.max(0, x), w)),
        h: Math.max(minSize, Math.min(1 - Math.max(0, y), h)),
      });
    };

    const onPointerUp = () => {
      dragModeRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [aspect, transformedDims]);

  const startDrag = (type: 'move' | 'nw' | 'ne' | 'sw' | 'se', e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragModeRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const handleReset = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setAspect(null);
    setCrop({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 });
  };

  const outW = Math.max(1, Math.round(transformedDims.width * crop.w));
  const outH = Math.max(1, Math.round(transformedDims.height * crop.h));

  const handleApplyCrop = async () => {
    if (!loadedImage) return;
    setIsApplying(true);
    try {
      // 1. Render full-resolution transformed image onto offscreen canvas
      const swap = rotation % 180 !== 0;
      const fullW = swap ? loadedImage.naturalHeight : loadedImage.naturalWidth;
      const fullH = swap ? loadedImage.naturalWidth : loadedImage.naturalHeight;

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = fullW;
      tempCanvas.height = fullH;
      const tCtx = tempCanvas.getContext('2d');
      if (!tCtx) throw new Error('Canvas unavailable');

      tCtx.save();
      tCtx.translate(fullW / 2, fullH / 2);
      tCtx.rotate((rotation * Math.PI) / 180);
      tCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      tCtx.drawImage(
        loadedImage,
        -loadedImage.naturalWidth / 2,
        -loadedImage.naturalHeight / 2
      );
      tCtx.restore();

      // 2. Slice selected crop rectangle
      const sx = Math.round(crop.x * fullW);
      const sy = Math.round(crop.y * fullH);
      const sw = Math.max(1, Math.round(crop.w * fullW));
      const sh = Math.max(1, Math.round(crop.h * fullH));

      const outCanvas = document.createElement('canvas');
      outCanvas.width = sw;
      outCanvas.height = sh;
      const oCtx = outCanvas.getContext('2d');
      if (!oCtx) throw new Error('Canvas unavailable');

      oCtx.drawImage(tempCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

      const blob = await new Promise<Blob>((resolve, reject) => {
        outCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to export cropped image'))),
          outputFormat,
          0.92
        );
      });

      const ext = outputFormat === 'image/png' ? 'png' : 'jpg';
      const file = new File([blob], `cropped-image-${Date.now()}.${ext}`, {
        type: outputFormat,
      });

      await onApply(file);
      onClose();
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to export cropped pixels from this image.'
      );
    } finally {
      setIsApplying(false);
    }
  };

  const modalContent = (
    <div
      className="noman-editor-portal fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Crop and transform image"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-2xl dark:border-[#232B3D] dark:bg-[#121723]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4E7EC] px-5 py-3.5 dark:border-[#232B3D]">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Crop &amp; Transform Image
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Drag corners to crop, lock an aspect ratio, or rotate and flip before saving.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Close crop studio"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Stage */}
        <div className="flex flex-1 items-center justify-center overflow-auto bg-[#0F131C] p-6">
          {loadError ? (
            <div className="max-w-md rounded-xl border border-amber-500/30 bg-amber-950/40 p-5 text-center text-sm text-amber-200">
              {loadError}
            </div>
          ) : (
            <div
              ref={stageRef}
              className="relative inline-block select-none touch-none leading-none"
            >
              <canvas
                ref={previewCanvasRef}
                className="block max-h-[54vh] max-w-full rounded"
              />

              {/* Dimmed exterior masks */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 bg-black/55"
                style={{ height: `${crop.y * 100}%` }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/55"
                style={{ height: `${(1 - crop.y - crop.h) * 100}%` }}
              />
              <div
                className="pointer-events-none absolute left-0 bg-black/55"
                style={{
                  top: `${crop.y * 100}%`,
                  height: `${crop.h * 100}%`,
                  width: `${crop.x * 100}%`,
                }}
              />
              <div
                className="pointer-events-none absolute right-0 bg-black/55"
                style={{
                  top: `${crop.y * 100}%`,
                  height: `${crop.h * 100}%`,
                  width: `${(1 - crop.x - crop.w) * 100}%`,
                }}
              />

              {/* Interactive Crop Box */}
              <div
                onPointerDown={(e) => startDrag('move', e)}
                className="absolute cursor-move border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                }}
              >
                {/* Rule of thirds guide */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  <div className="border-r border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-r border-b border-white/30" />
                  <div className="border-b border-white/30" />
                  <div className="border-r border-white/30" />
                  <div className="border-r border-white/30" />
                  <div />
                </div>

                {/* Corner Handles */}
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                  const posClass =
                    corner === 'nw'
                      ? '-top-2 -left-2 cursor-nwse-resize'
                      : corner === 'ne'
                        ? '-top-2 -right-2 cursor-nesw-resize'
                        : corner === 'sw'
                          ? '-bottom-2 -left-2 cursor-nesw-resize'
                          : '-bottom-2 -right-2 cursor-nwse-resize';
                  return (
                    <div
                      key={corner}
                      onPointerDown={(e) => startDrag(corner, e)}
                      className={`absolute h-4 w-4 rounded-sm border border-slate-900 bg-white shadow ${posClass}`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Controls Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E7EC] bg-white px-5 py-3.5 dark:border-[#232B3D] dark:bg-[#121723]">
          <div className="flex flex-wrap items-center gap-3">
            {/* Aspect Presets */}
            <div className="flex items-center gap-1 rounded-lg bg-[#F1F3F7] p-1 dark:bg-[#171E2E]">
              {ASPECT_PRESETS.map((preset) => {
                const active = aspect === preset.ratio;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleAspectSelect(preset.ratio)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Rotate / Flip */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 270) % 360)}
                title="Rotate 90° left"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                title="Rotate 90° right"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFlipH((v) => !v)}
                title="Flip horizontal"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  flipH
                    ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                    : 'border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <FlipHorizontal2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFlipV((v) => !v)}
                title="Flip vertical"
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  flipV
                    ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'
                    : 'border-[#E4E7EC] text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <FlipVertical2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset crop"
                className="flex h-8 items-center gap-1 rounded-lg border border-[#E4E7EC] px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {transformedDims.width > 0 && (
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {outW} × {outH} px
              </span>
            )}
            <div
              className="flex items-center gap-0.5 rounded-lg border border-[#E4E7EC] bg-[#F1F3F7] p-0.5 dark:border-[#232B3D] dark:bg-[#171E2E]"
              role="group"
              aria-label="Output format"
            >
              {(
                [
                  { label: 'JPEG', value: 'image/jpeg' },
                  { label: 'PNG', value: 'image/png' },
                ] as const
              ).map((fmt) => {
                const active = outputFormat === fmt.value;
                return (
                  <button
                    key={fmt.value}
                    type="button"
                    onClick={() => setOutputFormat(fmt.value)}
                    className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {fmt.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-lg border border-[#E4E7EC] px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={Boolean(loadError) || isApplying || !loadedImage}
              onClick={handleApplyCrop}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
            >
              <Check className="h-3.5 w-3.5" />
              {isApplying ? 'Applying...' : 'Apply Crop'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
