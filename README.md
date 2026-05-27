# 图片融合替换站

基于 Next.js 与阿里云百炼（万相 `wan2.7-image-pro`）的多图融合 Web 应用：上传参考图与替换图，AI 将图2自然融合进图1。

## 前置条件

1. [获取百炼 API Key](https://help.aliyun.com/zh/model-studio/get-api-key)
2. 在百炼控制台开通 **万相图像编辑** / `wan2.7-image-pro` 模型权限

## 环境配置

复制环境变量模板并填入你的 Key：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`：

```env
DASHSCOPE_API_KEY=sk-your-api-key-here
```

若 API Key 属于非北京地域，可设置 `DASHSCOPE_BASE_URL`（参见 `.env.local.example`）。

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 使用说明

1. **图1（参考图）**：作为场景/底图
2. **图2（替换图）**：要融合进参考图的主体素材
3. 点击「开始替换」，等待约 10–30 秒
4. 查看并下载生成结果（百炼返回的 URL **24 小时内有效**）

支持格式：JPEG、PNG、WebP，单张最大 10MB。

## 技术说明

- 服务端通过 DashScope 异步 API 调用百炼，API Key 仅存于服务端
- 固定提示词写死在 `src/lib/dashscope.ts`，不暴露给前端
- 前端轮询 `/api/replace?taskId=...` 获取任务状态

## 费用

调用按百炼平台计费，请在控制台查看用量与定价。

## 参考文档

- [万相图像编辑](https://help.aliyun.com/zh/model-studio/wan-image-edit)
