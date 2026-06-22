import React from 'react';

interface ImageUploaderProps {
  id: string;
  selectedFile: File | null;
  previewUrl: string | null;
  dragOver: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (file: File | null) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  previewHeight?: number;
}

const UploadIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    className="w-5 h-5 stroke-current"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  id,
  selectedFile,
  previewUrl,
  dragOver,
  fileInputRef,
  onFileChange,
  onDragOver,
  onDragLeave,
  onDrop,
  previewHeight = 220,
}) => (
  <div>
    <div
      className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition-all duration-300 ease-out cursor-pointer p-6 text-center ${
        dragOver
          ? 'border-peach bg-peach-light shadow-xs scale-[0.99]'
          : 'border-cream-border bg-white/40 hover:bg-white/90 hover:border-peach hover:shadow-xs'
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        id={id}
        ref={fileInputRef}
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          if (e.target.files?.[0]) onFileChange(e.target.files[0]);
        }}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-2 pointer-events-none">
        <div className="w-10 h-10 rounded-full bg-peach-light flex items-center justify-center text-peach-dark mb-1">
          <UploadIcon />
        </div>
        <span className="text-[13.5px] text-neutral-600 font-bold block">
          {selectedFile ? selectedFile.name : 'คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่'}
        </span>
        <span className="text-[12px] text-neutral-400 block">PNG, JPEG, WEBP — ไม่เกิน 5MB</span>
      </div>
    </div>

    {previewUrl && (
      <div
        className="mt-3 rounded-2xl overflow-hidden border border-cream-border shadow-xs animate-fade-in relative group"
        style={{ maxHeight: `${previewHeight}px` }}
      >
        <img
          src={previewUrl}
          alt="Preview"
          className="w-full object-cover block"
          style={{ height: `${previewHeight}px` }}
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFileChange(null);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center text-[12px] transition-colors cursor-pointer"
          title="ลบรูปภาพ"
        >
          ✕
        </button>
      </div>
    )}
  </div>
);
