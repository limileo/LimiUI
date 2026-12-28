# LimiUI 数据看板

解压后直接打开 `index.html`，使用左栏或手机菜单切换模型用量、增长转化和订阅收入。全部数据在本机生成，不连接业务服务。

- 页面右上角可按模型、渠道或方案筛选，时间范围为近 7、14、30 天。选择指标卡可切换趋势。点击图例切换序列，点击日期或按方向键定位后按 Enter 查看明细。
- 导出 CSV 包含当前筛选范围的所有日期，每个分类独立一行。每日明细支持排序、翻页和单日导出。各指标口径见页面内「指标说明」。
- `dashboard.tsx` 负责布局和交互，`dashboard.css` 负责响应式样式。替换 `data.ts` 中的 records 和 heatRows 可以对接真实数据。示例用固定的 60 天作为当前周期和对照周期，按 UTC 日汇总。热力图按示例时段权重分摊，真实业务应改用实际分时统计。
- 用量记录依次保存请求数、Token 总量、累计耗时和成功请求数，先求和再计算平均值和比率。增长按首次访问日归因，收入按订单和退款处理日期归因。
- 修改源码需要 Node.js 22。运行 `npm install`、`npm run check`、`npm run build` 重新生成独立页面。LimiUI 从 npm 安装。分发请保留相关许可和署名。

## Dashboard starter

Open `index.html` and use the sidebar or mobile menu to switch between usage, conversion and revenue. Filter by category and date range, select a metric, then press Enter on a date for details. CSV export respects active filters. All data is local.

Replace `records` and `heatRows` in `data.ts` with your own UTC daily and hourly aggregates. For usage, sum requests, tokens, elapsed time and successful requests before computing means and rates. The demo distributes activity using fictional hourly weights. Edit `dashboard.tsx` and `dashboard.css` for interactions and layout. Use Node.js 22 and run `npm install`, `npm run check` and `npm run build` in this folder. Retain the included notices.
