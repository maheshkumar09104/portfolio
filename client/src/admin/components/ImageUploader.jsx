import React, { useId, useRef, useState } from 'react';
import { ImagePlus, Link as LinkIcon, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { adminPortfolioService } from '../../services/portfolioService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { isSafeHttpUrl } from '../../utils/formatters';

export function ImageUploader({
  label = 'Image',
  value,
  onChange,
  folder = 'general',
  aspectClass = 'aspect-[16/10]',
  allowUrlFallback = true,
  onRemove,
}) {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState('');
  const [urlMode, setUrlMode] = useState(false);
  const [manualUrl, setManualUrl] = useState('');

  const displayUrl = localPreview || value?.url || '';

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
      toast.error('Please upload a JPG, PNG, WebP, or AVIF image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    setLocalPreview(tempUrl);
    setUploading(true);

    try {
      const uploaded = await adminPortfolioService.uploadImage(file, folder);
      onChange({ url: uploaded.url, publicId: uploaded.publicId });
      toast.success('Image uploaded to Cloudinary.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Image upload failed. You can also paste a direct HTTPS URL.'));
    } finally {
      URL.revokeObjectURL(tempUrl);
      setLocalPreview('');
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyUrl = () => {
    const trimmed = manualUrl.trim();
    if (!isSafeHttpUrl(trimmed)) {
      toast.error('Please enter a valid http:// or https:// image URL.');
      return;
    }
    onChange({ url: trimmed, publicId: '' });
    setManualUrl('');
    setUrlMode(false);
    toast.success('Image URL attached.');
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove();
    } else {
      onChange({ url: '', publicId: '' });
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">{label}</span>
        {allowUrlFallback && (
          <button
            type="button"
            onClick={() => setUrlMode((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
          >
            <LinkIcon className="h-3 w-3" />
            {urlMode ? 'Upload File' : 'Use Image URL'}
          </button>
        )}
      </div>

      {displayUrl && (
        <div className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-surface-950">
          <div className={`${aspectClass} w-full`}>
            <img
              src={displayUrl}
              alt={label}
              className={`h-full w-full object-cover ${uploading ? 'opacity-50' : ''}`}
            />
          </div>
          {uploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-950/60 backdrop-blur-sm">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-300" />
              <span className="text-xs font-medium text-white">Uploading...</span>
            </div>
          )}
          {!uploading && (
            <div className="absolute right-2.5 top-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-surface-950/85 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm hover:bg-surface-800"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                aria-label="Remove image"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/20 text-rose-200 backdrop-blur-sm hover:bg-rose-500/35"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {urlMode ? (
        <div className="flex gap-2">
          <input
            type="url"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="https://example.com/image.png"
            className="input-field flex-1"
          />
          <button type="button" onClick={handleApplyUrl} className="btn-secondary shrink-0 !py-2">
            Apply
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-6 text-center transition-colors hover:border-indigo-400/50 hover:bg-indigo-500/[0.05] ${
            uploading ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-indigo-300" />
          ) : (
            <ImagePlus className="h-6 w-6 text-indigo-300" aria-hidden="true" />
          )}
          <span className="text-xs font-medium text-slate-200">
            {uploading ? 'Uploading image...' : displayUrl ? 'Click to upload a new image' : 'Click to upload image'}
          </span>
          <span className="text-[11px] text-slate-500">JPG, PNG, WebP, or AVIF · Max 5 MB</span>
        </label>
      )}

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileChange}
        className="sr-only"
      />
    </div>
  );
}
