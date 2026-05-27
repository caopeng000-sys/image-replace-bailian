"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type GeneratePanelProps = {
  referenceFile: File | null;
  replacementFile: File | null;
};

type Status = "idle" | "uploading" | "processing" | "done" | "failed";

const POLL_INTERVAL_MS = 2000;

export function GeneratePanel({
  referenceFile,
  replacementFile,
}: GeneratePanelProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const canGenerate = Boolean(referenceFile && replacementFile);
  const isBusy = status === "uploading" || status === "processing";

  const pollTask = useCallback(
    (taskId: string) => {
      stopPolling();

      const check = async () => {
        try {
          const res = await fetch(
            `/api/replace?taskId=${encodeURIComponent(taskId)}`,
          );
          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.error || "查询任务失败");
          }

          if (data.status === "done" && data.imageUrl) {
            stopPolling();
            setResultUrl(data.imageUrl);
            setStatus("done");
            return;
          }

          if (data.status === "failed") {
            stopPolling();
            setStatus("failed");
            setError(data.message || "生成失败");
            return;
          }
        } catch (err) {
          stopPolling();
          setStatus("failed");
          setError(err instanceof Error ? err.message : "轮询失败");
        }
      };

      void check();
      pollRef.current = setInterval(() => void check(), POLL_INTERVAL_MS);
    },
    [stopPolling],
  );

  const handleGenerate = async () => {
    if (!referenceFile || !replacementFile) return;

    stopPolling();
    setError(null);
    setResultUrl(null);
    setStatus("uploading");

    const formData = new FormData();
    formData.append("reference", referenceFile);
    formData.append("replacement", replacementFile);

    try {
      const res = await fetch("/api/replace", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "提交失败");
      }

      if (!data.taskId) {
        throw new Error("未返回任务 ID");
      }

      setStatus("processing");
      pollTask(data.taskId);
    } catch (err) {
      setStatus("failed");
      setError(err instanceof Error ? err.message : "提交失败");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        disabled={!canGenerate || isBusy}
        onClick={() => void handleGenerate()}
        className="w-full rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
      >
        {status === "uploading" && "正在上传…"}
        {status === "processing" && "AI 正在融合图片…"}
        {status !== "uploading" && status !== "processing" && "开始替换"}
      </button>

      {status === "processing" && (
        <p className="text-center text-sm text-zinc-500">
          通常需要 10–30 秒，请稍候
        </p>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {resultUrl && status === "done" && (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-zinc-900">生成结果</h3>
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resultUrl}
              alt="生成结果"
              className="w-full object-contain"
            />
          </div>
          <p className="text-xs text-zinc-500">
            结果链接 24 小时内有效，请及时下载保存
          </p>
          <a
            href={resultUrl}
            download="replaced-image.png"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
          >
            下载图片
          </a>
        </div>
      )}
    </div>
  );
}
