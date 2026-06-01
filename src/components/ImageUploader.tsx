"use client";

import { useRef, useState } from "react";

interface ImageUploaderProps {
  onImageSelect: (file: File, preview: string) => void;
  preview: string | null;
}

export default function ImageUploader({ onImageSelect, preview }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      onImageSelect(file, e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div
      className={`
        relative border-4 border-dashed rounded-2xl p-6 text-center cursor-pointer
        transition-all duration-200 min-h-52
        ${dragging ? "border-amber-500 bg-amber-100" : "border-amber-300 bg-white/60 hover:bg-white/80"}
      `}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
      {preview ? (
        <div className="flex flex-col items-center gap-3">
          <img src={preview} alt="업로드된 문제" className="max-h-72 object-contain rounded-xl shadow-md" />
          <p className="text-sm text-amber-700 font-medium">클릭하여 다른 이미지 선택</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="text-6xl">📸</div>
          <div>
            <p className="text-xl font-bold text-amber-700">문제 사진을 업로드하세요</p>
            <p className="text-sm text-amber-600 mt-1">클릭하거나 드래그 앤 드롭</p>
          </div>
          <p className="text-xs text-gray-500">JPG, PNG, WEBP 지원</p>
        </div>
      )}
    </div>
  );
}
