# LimiUI 产品主页与着陆页

直接打开 `index.html`，点右上角的网格图标切换模板。可将页面片段 `#gateway`、`#notes`、`#vault` 或 `#build` 加在文件地址后面。支持无网络运行，不需要模型密钥。

| 页面 | 源文件 | 可替换内容 |
| --- | --- | --- |
| AI 网关主页 | gateway.tsx | 模型目录、单价、请求和响应。使用示例域名，点击运行只展示本地数据。 |
| 会议纪要主页 | notes.tsx | 会议原文、结论、待办、套餐。时间轴只回放文字，导出 Markdown。 |
| 私有部署着陆页 | vault.tsx | 部署环境与评估问题。清单中的试点比例仅作演示。 |
| 开发者日着陆页 | build-day.tsx | 讲者、场次与日历导出。活动均为虚构。调整日期时同步修改日历 UTC 时间。 |

使用 Node.js 22 或更高版本，执行 `npm install`、`npm run check` 和 `npm run build` 重新生成单文件页面。项目依赖同目录的 LimiUI 安装包。仅保留一页时可在 main.tsx 中直接渲染对应组件，并在 shared.tsx 中移除模板切换入口。页面视觉与布局在 sites.css，矢量主视觉在 art.tsx。应用运行时不收集表单、不发起交易。切换页面会重置演示状态，需要的文件请先导出。

生产接入请将 API 密钥留在服务端，按实际接口替换演示请求。日程文件由访客自行导入，不会向讲者发通知。保留包内的许可和依赖声明。

## Product and landing pages

Open `index.html` offline and select a page with the grid button. The fragments `#gateway`, `#notes`, `#vault` and `#build` open the API gateway, meeting notes, private deployment and event pages. Examples, pricing, checklists and calendar data are fictional. Export work before switching pages.

Edit `gateway.tsx`, `notes.tsx`, `vault.tsx` or `build-day.tsx`. Keep event dates in sync with UTC calendar exports. Shared styles and illustrations live in `sites.css` and `art.tsx`. Use Node.js 22 and run `npm install`, `npm run check` and `npm run build` to regenerate the page.
