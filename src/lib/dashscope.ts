const DEFAULT_BASE_URL = "https://dashscope.aliyuncs.com/api/v1";
const MODEL = "wan2.7-image-pro";

export const FIXED_PROMPT =
  "把图2的主体内容自然融合替换到图1的场景中，保持图1的整体构图、光照和风格一致。";

function getBaseUrl(): string {
  return process.env.DASHSCOPE_BASE_URL ?? DEFAULT_BASE_URL;
}

function getApiKey(): string {
  const key = process.env.DASHSCOPE_API_KEY;
  if (!key) {
    throw new Error("未配置 DASHSCOPE_API_KEY，请在 .env.local 中设置");
  }
  return key;
}

type DashScopeContent =
  | { text: string }
  | { image: string };

interface CreateTaskResponse {
  output?: {
    task_id?: string;
    task_status?: string;
  };
  code?: string;
  message?: string;
}

interface TaskQueryResponse {
  output?: {
    task_id?: string;
    task_status?: string;
    choices?: Array<{
      message?: {
        content?: Array<{
          type?: string;
          image?: string;
        }>;
      };
    }>;
  };
  code?: string;
  message?: string;
}

export type TaskResult =
  | { status: "processing" }
  | { status: "done"; imageUrl: string }
  | { status: "failed"; message: string };

export async function createImageEditTask(
  referenceBase64: string,
  replacementBase64: string,
): Promise<string> {
  const apiKey = getApiKey();
  const baseUrl = getBaseUrl();

  const content: DashScopeContent[] = [
    { text: FIXED_PROMPT },
    { image: referenceBase64 },
    { image: replacementBase64 },
  ];

  const response = await fetch(
    `${baseUrl}/services/aigc/image-generation/generation`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-DashScope-Async": "enable",
      },
      body: JSON.stringify({
        model: MODEL,
        input: {
          messages: [
            {
              role: "user",
              content,
            },
          ],
        },
        parameters: {
          size: "2K",
          n: 1,
          watermark: false,
        },
      }),
    },
  );

  const data = (await response.json()) as CreateTaskResponse;

  if (!response.ok) {
    throw new Error(
      data.message || data.code || `创建任务失败（HTTP ${response.status}）`,
    );
  }

  const taskId = data.output?.task_id;
  if (!taskId) {
    throw new Error("未返回 task_id");
  }

  return taskId;
}

export async function getTaskStatus(taskId: string): Promise<TaskResult> {
  const apiKey = getApiKey();
  const baseUrl = getBaseUrl();

  const response = await fetch(`${baseUrl}/tasks/${taskId}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  const data = (await response.json()) as TaskQueryResponse;

  if (!response.ok) {
    throw new Error(
      data.message || data.code || `查询任务失败（HTTP ${response.status}）`,
    );
  }

  const taskStatus = data.output?.task_status;

  if (taskStatus === "SUCCEEDED") {
    const choices = data.output?.choices ?? [];
    for (const choice of choices) {
      const contents = choice.message?.content ?? [];
      for (const item of contents) {
        if (item.type === "image" && item.image) {
          return { status: "done", imageUrl: item.image };
        }
        if (item.image) {
          return { status: "done", imageUrl: item.image };
        }
      }
    }
    return { status: "failed", message: "任务成功但未返回图片" };
  }

  if (taskStatus === "FAILED" || taskStatus === "CANCELED") {
    return {
      status: "failed",
      message: data.message || `任务状态：${taskStatus}`,
    };
  }

  return { status: "processing" };
}
