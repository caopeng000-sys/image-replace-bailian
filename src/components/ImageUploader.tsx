"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MAX_IMAGE_BYTES } from "@/lib/constants";

const ACCEPT = "image/jpeg,image/png,image/webp";

type ImageUploaderProps = {
  label: string;
  description: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
};

export function ImageUploader({
  label,
  description,
  file,
  onFileChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = useCallback(
    (selected: File | null) => {
      setError(null);
      if (!selected) {
        onFileChange(null);
        return;
      }

      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (!allowed.includes(selected.type)) {
        setError("仅支持 JPEG、PNG、WebP");
        return;
      }
      if (selected.size > MAX_IMAGE_BYTES) {
        setError("图片不能超过 10MB");
        return;
      }

      onFileChange(selected);
    },
    [onFileChange],
  );

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  return (
    <div className="flex flex-col gap-2">
      <div>
        <h3 className="text-sm font-medium text-zinc-900">{label}</h3>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>

      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors ${
          dragOver
            ? "border-indigo-400 bg-indigo-50"
            : "border-zinc-200 bg-zinc-50 hover:border-zinc-300 hover:bg-zinc-100"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />

        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={label}
            className="absolute inset-0 h-full w-full object-contain p-2"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-zinc-500">
            <span className="text-3xl">+</span>
            <span className="text-sm">点击或拖拽上传</span>
            <span className="text-xs">JPEG / PNG / WebP，最大 10MB</span>
          </div>
        )}
      </div>

      {file && (
        <div className="flex items-center justify-between text-xs text-zinc-600">
          <span className="truncate">{file.name}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleFile(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="text-indigo-600 hover:text-indigo-800"
          >
            清除
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
