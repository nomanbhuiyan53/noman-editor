import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Upload, Link2, Images, X, Check } from 'lucide-react';
import type { DynamicImageAttributes, SampleImageAsset } from '../types';
import { sanitizeImageUrl } from '../utils/sanitize';

interface ImageInsertModalProps {
  sampleGallery?: SampleImageAsset[];
  onClose: () => void;
  onUploadFile: (file: File) => Promise<string>;
  onInsert: (attrs: Partial<DynamicImageAttributes> & { src: string }) => boolean | void;
}

export const ImageInsertModal: React.FC<ImageInsertModalProps> = ({
  sampleGallery = [],
  onClose,
  onUploadFile,
  onInsert,
}) => {
  const [tab, setTab] = useState<'upload' | 'url' | 'gallery'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [captionInput, setCaptionInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    try {
      const uploadedSrc = await onUploadFile(file);
      const safeSrc = sanitizeImageUrl(uploadedSrc);
      if (!safeSrc) {
        setErrorMsg(
          'Upload returned an unsupported image URL format. Expected an http(s) URL, relative path, or image data URL.'
        );
        return;
      }

      const inserted = onInsert({
        src: safeSrc,
        alt: altInput.trim() || file.name.replace(/\.[^.]+$/, ''),
        caption: captionInput.trim(),
        width: '85%',
        align: 'center',
      });
      if (inserted === false) {
        setErrorMsg('Could not insert image into the document.');
        return;
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUrlInsert = () => {
    const safe = sanitizeImageUrl(urlInput);
    if (!safe) {
      setErrorMsg('Please enter a valid http:// or https:// image URL.');
      return;
    }
    const inserted = onInsert({
      src: safe,
      alt: altInput.trim() || 'Embedded image',
      caption: captionInput.trim(),
      width: '85%',
      align: 'center',
    });
    if (inserted === false) {
      setErrorMsg('Could not insert image into the document.');
      return;
    }
    onClose();
  };

  const modalContent = (
    <div
      className="noman-editor-portal fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Insert dynamic image"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-2xl dark:border-[#232B3D] dark:bg-[#121723]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4E7EC] px-5 py-3.5 dark:border-[#232B3D]">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Insert Dynamic Image
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-1 border-b border-[#E4E7EC] bg-[#F7F8FA] px-5 py-2 dark:border-[#232B3D] dark:bg-[#171E2E]">
          {(
            [
              { id: 'upload', label: 'Upload File', icon: Upload },
              { id: 'url', label: 'Image URL', icon: Link2 },
              ...(sampleGallery.length > 0
                ? [{ id: 'gallery', label: 'Sample Gallery', icon: Images }]
                : []),
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id as 'upload' | 'url' | 'gallery');
                  setErrorMsg(null);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#232B3D] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {tab === 'upload' && (
            <div className="space-y-4">
              {/* File input kept OUTSIDE the clickable dropzone so clicks never bubble/re-trigger */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => {
                  if (!isUploading) fileInputRef.current?.click();
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
                  isDragging
                    ? 'border-[#2563EB] bg-blue-50/60 dark:bg-blue-500/10'
                    : 'border-[#CBD2DF] bg-[#F7F8FA] hover:border-[#2563EB] dark:border-[#33415C] dark:bg-[#171E2E]'
                }`}
              >
                <Upload className="mb-3 h-7 w-7 text-[#2563EB]" />
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {isUploading ? 'Processing upload...' : 'Drop an image here, or click to browse'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  PNG, JPG, WebP, or GIF · Supports custom onImageUpload hook
                </p>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="mt-4 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isUploading ? 'Uploading...' : 'Choose Image File'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Caption (optional)
                  </label>
                  <input
                    type="text"
                    value={captionInput}
                    onChange={(e) => setCaptionInput(e.target.value)}
                    placeholder="Figure caption..."
                    className="w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Alt text (optional)
                  </label>
                  <input
                    type="text"
                    value={altInput}
                    onChange={(e) => setAltInput(e.target.value)}
                    placeholder="Accessible description..."
                    className="w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
                  />
                </div>
              </div>
              {errorMsg && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
                  {errorMsg}
                </p>
              )}
            </div>
          )}

          {tab === 'url' && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Image URL
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleUrlInsert();
                    }
                  }}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
                />
              </div>

              {sanitizeImageUrl(urlInput) && (
                <div className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] p-2 dark:border-[#232B3D] dark:bg-[#171E2E]">
                  <img
                    src={sanitizeImageUrl(urlInput) || ''}
                    alt="URL preview"
                    referrerPolicy="no-referrer"
                    className="max-h-44 w-full rounded-lg object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Caption (optional)
                  </label>
                  <input
                    type="text"
                    value={captionInput}
                    onChange={(e) => setCaptionInput(e.target.value)}
                    placeholder="Figure caption..."
                    className="w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Alt text
                  </label>
                  <input
                    type="text"
                    value={altInput}
                    onChange={(e) => setAltInput(e.target.value)}
                    placeholder="Describe the image..."
                    className="w-full rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E] dark:text-slate-100"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
                  {errorMsg}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 rounded-lg border border-[#E4E7EC] px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#232B3D] dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUrlInsert}
                  className="flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  Insert Image
                </button>
              </div>
            </div>
          )}

          {tab === 'gallery' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {sampleGallery.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onInsert({
                      src: asset.src,
                      alt: asset.alt,
                      title: asset.title,
                      caption: asset.caption,
                      width: '85%',
                      align: 'center',
                    });
                    onClose();
                  }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E4E7EC] bg-white text-left transition-colors hover:border-[#2563EB] dark:border-[#232B3D] dark:bg-[#171E2E]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <img
                      src={asset.src}
                      alt={asset.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {asset.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {asset.category}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
