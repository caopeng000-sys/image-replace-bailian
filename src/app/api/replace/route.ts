import { NextRequest, NextResponse } from "next/server";
import { createImageEditTask, getTaskStatus } from "@/lib/dashscope";
import { fileToBase64DataUrl, validateImageFile } from "@/lib/image";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const reference = formData.get("reference");
    const replacement = formData.get("replacement");

    if (!(reference instanceof File) || !(replacement instanceof File)) {
      return NextResponse.json(
        { error: "请上传参考图（reference）和替换图（replacement）" },
        { status: 400 },
      );
    }

    const refError = validateImageFile(reference);
    if (refError) {
      return NextResponse.json(
        { error: `参考图：${refError}` },
        { status: 400 },
      );
    }

    const replaceError = validateImageFile(replacement);
    if (replaceError) {
      return NextResponse.json(
        { error: `替换图：${replaceError}` },
        { status: 400 },
      );
    }

    const [refBase64, replaceBase64] = await Promise.all([
      fileToBase64DataUrl(reference),
      fileToBase64DataUrl(replacement),
    ]);

    const taskId = await createImageEditTask(refBase64, replaceBase64);

    return NextResponse.json({ taskId });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "创建任务时发生未知错误";
    const status = message.includes("DASHSCOPE_API_KEY") ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function GET(request: NextRequest) {
  const taskId = request.nextUrl.searchParams.get("taskId");

  if (!taskId) {
    return NextResponse.json({ error: "缺少 taskId 参数" }, { status: 400 });
  }

  try {
    const result = await getTaskStatus(taskId);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "查询任务时发生未知错误";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
