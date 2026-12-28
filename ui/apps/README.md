# LimiUI 独立模板

解压后在此目录使用 Node.js 22 执行 `node server.mjs`，浏览器打开 [本机预览](http://127.0.0.1:3200/)。已提供构建产物，首次预览无需安装依赖。端口冲突时使用 `PORT=3210 node server.mjs`。

## 工作区

两个工程共用 `workspace.tsx` 和 `app.css`。用 ⌘ K 或 Ctrl K 搜索标题与正文，点击页顶名称可重命名或删除记录。点击星标收藏，左下角「个人工作区」可以切换外观。屏幕宽度不超过 1060px 时，导航和右侧面板都改为抽屉。

- 对话助手工程包含六个示例。新建对话后可从提示词库填入问题。点击回答下方的文稿卡片可阅读、编辑、下载 Markdown。每个版本分别保存草稿，导出对话保留该版本的回答原文，导出文稿使用编辑后的内容。
- 访谈示例用 8 份虚构记录和两份预设报告演示资料研究。点击主题核对原文，输入研究问题后点「重新分析」或「开始分析」，单次确认后即可看到流式结果。笔记随报告一起导出。

对话、草稿、笔记和版本按浏览器来源本地保存。示例模式只提供预置回答和本地关键词摘录。

## 本地验收

执行 `node --test service.test.mjs`，使用临时本机端口运行流式接口与异常回归，无需模型密钥。重新安装依赖后还可以运行 `npm run check` 和 `npm run build` 验证类型与编译。开发环境使用 React 19.3.1、TypeScript 7.1.2、esbuild 0.28.2。

历史记录保存在当前浏览器、当前来源下，包含问题和回答。演示资料均为虚构。处理敏感资料前应替换存储与授权机制。

## 接入服务

默认使用内置本地示例引擎。外部模型可通过仅服务端读取的环境变量接入，修改后重启服务。请在运行环境中注入凭据，不要将凭据写入源码或前端变量。

| 名称 | 含义 |
| --- | --- |
| LIMI_CHAT_URL | 可信服务的完整 HTTPS Chat Completions 接口地址 |
| LIMI_CHAT_KEY | 该接口的服务端凭据 |
| LIMI_CHAT_MODEL | 上游模型标识 |

服务端按流式 Chat Completions 协议请求模型，转换为逐行 JSON 事件。文本由 `type=text` 和 `value` 传递，终态为 `done` 或 `error`。中途断流按失败处理。浏览器通过 AbortController 取消生成，连接断开也会中止上游请求。服务端默认 90 秒超时。只应使用获准发送给对应模型的资料。外部模型可能产生费用。

## 代码与部署

- 修改 TSX 或样式后运行 `npm install` 和 `npm run build`。LimiUI、React 与 esbuild 从 npm 安装，版本见 package.json。
- `stream.ts` 负责事件消费和取消，`engine.ts` 提供无密钥运行的本地演示，`server.mjs` 是服务适配入口。默认端口只绑定回环地址。使用浏览器打开服务地址，避免直接打开 public/index.html。
- 本地历史不跨设备同步。多人环境需接入业务账号、权限、速率及用量限制，替换本地存储和会话授权。示例不处理生产身份认证、支付或持久化检索。
- 请保留随附的许可声明。预构建文件位于 public，源文件和模型凭据必须留在外部静态服务目录之外。

## Chat and research starters

From the extracted folder, use Node.js 22 and run `node --test service.test.mjs`, then `node server.mjs`. Open [the local app](http://127.0.0.1:3200/?lang=en). The included build works without installing dependencies. Chat keeps drafts per answer version. Research asks for approval before using sample interviews. Conversations and notes are saved in local browser storage.

To use a streaming Chat Completions provider, supply `LIMI_CHAT_URL` (full HTTPS endpoint), `LIMI_CHAT_MODEL` and `LIMI_CHAT_KEY` to the server process only and restart. Leave all three unset for local examples. The server converts the stream to newline-delimited JSON events. Stopping a request cancels the upstream connection. Use fictional prompts during testing. A configured provider may charge for calls.

Edit `stream.ts` for the client and `server.mjs` for the adapter. Run `npm install`, `npm run check` and `npm run build` after editing. The preview binds to loopback. Before handling real data, implement authentication, server-side access checks, quotas and storage policies. Keep secrets and server code outside the public directory.
