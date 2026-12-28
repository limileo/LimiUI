# LimiUI · AI 工作流

直接打开 index.html，通过导航体验写作、智能体和智能分析。离线版使用内置样本，不需要密钥。开发环境使用 Node.js 22 以上，在工程目录运行 `npm install`、`npm run check`、`npm run build`。重新生成的 index.html 包含全部样式和脚本。

- writing.tsx 使用 sessionStorage 缓存正文与最近 20 份快照，接受改写前自动保存。关闭标签页前请导出 Markdown。浏览器不允许本地文件保存时页面会提示。将 rewrite 替换为业务改写函数，传递第三个参数 AbortSignal，用户确认后再写入。VoiceInput 在 HTTPS 或 localhost 下经许可录音，默认不发送音频。传入 transcribe 才会请求你实现的转写服务。
- agent.tsx 用本地访谈记录演示授权、调整步骤、停止和恢复。计时器模拟执行进度，实际统计和摘录使用勾选的资料。偏好、额度和任务状态仅在本页有效。接入业务时在服务端校验依赖和授权范围，按任务 ID 去重，再通过事件更新进度。
- analytics.tsx 用 data.ts 的模拟请求计算环比。周期按天对齐，按请求总数加权计算延迟。每个日期可展开及导出。实际使用时用相同字段的业务记录替换 records，第三个数值是总时长，第四个是成功数。

LimiUI 从 npm 安装，相关许可与依赖声明见同目录文件。

## Workflow starter

Open `index.html` for writing, agent tasks and analytics with offline sample data. In `writing.tsx`, export Markdown before closing the tab. The editor stores up to 20 snapshots in session storage. Pass the abort signal to your rewrite handler, wait for confirmation before applying edits and provide a transcription handler to process audio.

In `agent.tsx`, the sample simulates progress. Validate step dependencies and access on the server and deduplicate tasks by ID. In `analytics.tsx`, swap the sample records for daily totals and weight latency by request volume. Use Node.js 22 and run `npm install`, `npm run check` and `npm run build` to regenerate the self-contained page.
