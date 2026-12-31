# 连接对话界面与模型服务

[返回首页](../README.zh-CN.md) · [English](model.en.md)

## 先跑通本地对话

完成[构建](getting-started.md)后，在仓库根目录运行下列命令。保持三个 `LIMI_CHAT_*` 变量未设置。使用压缩包时，解压 `limiui-chat-starter-1.0.1.zip`，进入包含 `server.mjs` 的目录执行后两条命令。

```sh
cd build/ui/kits/chat
node --test service.test.mjs
node server.mjs
```

打开[对话助手](http://127.0.0.1:3200/)，发一条虚构问题，生成期间点击停止。已收到的文字应留下。测试使用本机模拟上游，覆盖中文跨分片、正常结束、意外断线和截断。研究工程位于 `build/ui/kits/research`，使用同一端口时先停止对话服务。

## 使用自己的模型

仅在独立工程服务端配置支持流式 Chat Completions 的接口。下面是配置格式，示例地址不可用。用运行环境提供实际值，凭据通过服务端密钥配置注入，勿写进仓库或浏览器环境。

```dotenv
LIMI_CHAT_URL=https://api.example.com/v1/chat/completions
LIMI_CHAT_MODEL=your-model-id
LIMI_CHAT_KEY=<server-only-secret>
```

三个变量须同时提供。重启 `node server.mjs`，检查同一来源的 [API 配置](http://127.0.0.1:3200/api/config)。`connected: true` 只表示服务端收到配置。用一条获准发送的测试消息确认模型实际返回内容和终止事件，外部调用可能计费。根目录的文档预览始终使用示例数据。

## 数据如何流动

| 环节 | 实现和责任 |
| --- | --- |
| 输入 | [AIComposer](../ui/blocks/composer.tsx) 通过 `onSubmit(text)` 交付正文。调用方负责传输、附件标识和失败重试 |
| 请求 | [stream.ts](../ui/apps/stream.ts) 向同源 `/api/chat` 提交 JSON。对话模式传 `mode: "chat"`、`question`、`docs: []`，可选 `previous` |
| 服务 | [server.mjs](../ui/apps/server.mjs) 获取上游流式响应，逐行输出 JSON。`text` 追加 `value`，`done` 标记完成，`error` 保留已收到的文字并提示重试 |
| 停止 | [对话页面](../ui/apps/chat.tsx) 驱动取消。自建页面将 `loading`、`onCancel` 接到同一请求，取消时调用 `AbortController.abort()`，忽略过期请求的片段 |
| 研究 | [访谈页面](../ui/apps/interviews.tsx) 在确认后提交问题和资料 ID、标题到 `/api/approve`，获得一次性票据，再随摘录提交到 `/api/chat` |

## 划清演示与业务责任

本机服务限制浏览器来源和请求范围。授权票据绑定本次问题和资料标识、标题，默认 90 秒过期。资料摘录来自客户端，生产环境请在服务端按当前身份核验文档权限并读取可信原文。模型选择、权限选择和工具确认都需由业务服务校验。

演示使用浏览器本地存储。处理真实资料前，明确哪些数据可以离开设备，接入身份验证、限流、用量限制和存储策略。仅展示可公开的任务进度，渲染生成代码时保留为文本。
