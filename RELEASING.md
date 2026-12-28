# 发布检查 · Release checklist

## 生成可复核的候选版本

1. 在独立的 LimiUI 根目录确认 `git status --short`、`git remote -v` 与提交者身份。首次公开前检查邮箱是否适合公开。保留所需的第三方声明，手工审阅素材授权、历史记录、个人信息和凭据。扫描工具只能覆盖已知模式。
2. 同步根清单、锁文件、`ui/package.json`、根目录与组件包的中英文 README、指南内安装命令和更新记录。检查示例依赖，并在 [LimiUI 官网](https://ui.limi.art/) 验证文档和下载链接。
3. 在干净目录依次运行 `npm ci`、`npm run check` 和 `npm run release:check`。后者只校验本地文件。`build/ui/manifest.json` 列出本次构建的产物、大小与 SHA-256。发布候选只从清单选取，忽略构建目录里旧版本文件。
4. 验证 `build/ui/index.html` 能断网打开、切换语言并下载压缩包。把组件包复制到消费端，执行 README 的安装示例。静态站使用 `build/ui/site/`，根域名构建不设置 `LIMI_BASE_PATH`。子目录预览使用 `LIMI_BASE_PATH=/LimiUI npm run build`，将产物挂载到对应前缀，完成后重新构建根目录版。
5. 首次安装浏览器时执行 `npx playwright install chromium firefox webkit`。在本次构建后执行 `npm run test:browsers`，对照[验证范围](docs/quality.md)复核实际设备、读屏、键盘和翻译。用 `npm run release:check -- --archive` 生成独立源码包，在空目录解压后验证安装与构建。

## 版本和文档复核

- 参考[迁移说明](docs/upgrade.md)确定变更范围。对照新旧包的导出、类型、样式入口、设计变量和内置文案。记录受影响版本、替代代码、升级与回退步骤。
- 在生成当前构建后执行 `npm run test:guides`。检查首页、指南、安装包 README 及模板说明中的链接，核对中英文操作步骤与实际界面。浏览器截图使用当前构建和虚构数据。
- 新增官网链接时验证对应页面，同步本地链接检查策略，保留离线说明。核对 README 的 npm 版本和主分支 CI 徽章。
- 首次显示月下载量前，检查[统计徽章](https://img.shields.io/npm/dm/limiui?color=7252d3)是否已返回数字。统计可用后，将中英文 README 中的 `badge/downloads-npm-7252d3` 同步换成 `npm/dm/limiui?color=7252d3`，保留 npm 统计链接。

## GitHub 仓库展示

- About 建议使用 “A minimal React component library for modern digital products. Build dashboards, AI workspaces and product sites with TypeScript and CSS.”
- Topics 建议使用 `react`、`typescript`、`component-library`、`design-system`、`data-visualization`、`dashboard`、`ai-chat`、`vite` 和 `nextjs`。Website 使用 `https://ui.limi.art`。
- 上传[仓库分享封面](docs/assets/social-preview.png)前，核对图中的组件和模板数量。检查中英文 README 的深浅色封面、窄屏布局、示例源码和展开后的组件目录。
- 修改交互示例时，用本地样本录制 `docs/assets/previews/` 下的 WebP，同时保留同名 `-still.webp` 静态图。模板预览从对应的中英文页面截取，存入 `docs/assets/templates/`。运行 `npm run test:guides` 检查引用。

## 需要维护者确认的外部操作

- 变更仓库可见性、私密安全报告、分支保护和 CI 权限前与维护者确认。核对公开提交邮箱和维护者联系渠道。
- 官网部署后验证 HTTPS、深层路由、规范地址、资源版本、下载大小及校验值。网站仅需静态目录。
- npm 单独决策。工作区、`ui/package.json` 和官网安装包均保留 `private: true`。发布前确认包名、权限、来源证明和最终文件清单。

CI 仅执行验证。所有推送、部署、打标签、创建 Release 和 npm 发布均需另行确认。

## npm 发布包

1. 在独立工作目录运行 `npm ci` 和 `npm run pack:npm`。脚本仅在临时副本中移除私有保护，生成 `build/npm/` 下的压缩包及 `manifest.json`。两项命令都不会发布。
2. 运行 `npm run test:npm`，用该压缩包验证 React 18、React 19、五个示例工程、Vite 和 Next.js。核对清单里的文件名、版本、SHA-256 和完整性摘要。
3. 用 `npm whoami` 核对账号，在 npm 官网确认双重认证。对照清单中的确切文件运行 `npm publish <tarball> --dry-run --access public`，不要用通配符选包。
4. 获得发布授权后，使用同一份已验证文件发布。在注册表核对版本和 `dist.integrity`，并从新目录安装该版本验证导入与样式。

## 独立发布 create-limiui

使用 Node.js 22.12 或更高版本。在仓库根目录执行 `npm run test:cli`，检查 `build/cli/` 下的文件清单、版本和完整性摘要。测试会在临时目录从 npm 安装公开的 LimiUI 组件包，分别检查 Vite 与 Next.js 的三种模板。

对相同压缩包执行 `npm publish <tarball> --dry-run --access public`。核对 npm 账号、双重认证和本次发布许可后，仅发布已验证的 CLI 压缩包。确认 npm 上的 `dist.integrity` 与本地一致，并在新目录使用 `npx create-limiui@latest` 创建项目，完成安装和构建后同步官网。组件包版本独立维护。

## Release review in English

Keep both source manifests private. Align both manifests, the lockfile, installation examples, migration notes and changelog. From a clean checkout, follow the [verification sequence](docs/quality.md). Inspect the generated tarball, screenshots, attribution, source history and downloadable artifacts. Repeat the build and release check with `LIMI_BASE_PATH=/LimiUI`, then restore a root build. Generate and validate the source ZIP using `npm run release:check -- --archive`.

Run `npm run pack:npm` and `npm run test:npm` to build and test the separate public package in `build/npm/`. Check the exact file against its manifest and run a dry run. After an authorized publication, verify the registry integrity and install the published version in a clean application.

CI only verifies changes. Confirm pushes, repository visibility, hosting, tags, GitHub releases and npm publication separately with the maintainer.

For the independent CLI, run `npm run test:cli` with Node.js 22.12 or later. Review the exact tarball in `build/cli/`, dry-run npm publish, and confirm authorization before publishing it. Verify registry integrity and scaffold a fresh app with `npx create-limiui@latest` before updating the website.
