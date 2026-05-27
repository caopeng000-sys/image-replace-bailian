"use client";

import { useState } from "react";
import { GeneratePanel } from "@/components/GeneratePanel";
import { ImageUploader } from "@/components/ImageUploader";

export default function Home() {
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [replacementFile, setReplacementFile] = useState<File | null>(null);

  return (
    <div className="min-h-full bg-zinc-50">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
            图片融合替换
          </h1>
          <p className="mt-2 text-sm text-zinc-600 sm:text-base">
            上传参考图与替换图，由阿里云百炼 AI 将图2自然融合进图1
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <ImageUploader
            label="图1 · 参考图"
            description="作为场景/底图"
            file={referenceFile}
            onFileChange={setReferenceFile}
          />
          <ImageUploader
            label="图2 · 替换图"
            description="要融合进参考图的主体"
            file={replacementFile}
            onFileChange={setReplacementFile}
          />
        </div>

        <div className="mt-8">
          <GeneratePanel
            referenceFile={referenceFile}
            replacementFile={replacementFile}
          />
        </div>
      </div>
    </div>
  );
}
