# 发布检查 · Release checklist

## 生成可复核的候选版本

1. 在独立的 LimiUI 根目录确认 `git status --short`、`git remote -v` 与提交者身份。首次公开前检查邮箱是否适合公开。保留所需的第三方声明，手工审阅素材授权、历史记录、个人信息和凭据。扫描工具只能覆盖已知模式。
2. 同步根清单、锁文件、`ui/package.json`、两份 README、组件包说明和更新记录。检查示例依赖和对外链接。官网暂定 https://ui.limi.art ，上线前保留预告说明。
3. 在干净目录依次运行 `npm ci`、`npm run check` 和 `npm run release:check`。后者只校验本地文件。`build/ui/manifest.json` 列出本次构建的产物、大小与 SHA-256。发布候选只从清单选取，忽略构建目录里旧版本文件。
4. 验证 `build/ui/index.html` 能断网打开、切换语言并下载压缩包。把组件包复制到消费端，执行 README 的安装示例。静态站使用 `build/ui/site/`，根域名构建不设置 `LIMI_BASE_PATH`。子目录预览使用 `LIMI_BASE_PATH=/LimiUI npm run build`，将产物挂载到对应前缀，完成后重新构建根目录版。
5. 首次安装浏览器时执行 `npx playwright install chromium firefox webkit`。在本次构建后执行 `npm run test:browsers`，对照[验证范围](docs/quality.md)复核实际设备、读屏、键盘和翻译。用 `npm run release:check -- --archive` 生成独立源码包，在空目录解压后验证安装与构建。

## 需要维护者确认的外部操作

- 确认独立 GitHub 仓库、可公开的提交邮箱和维护者联系渠道。配置私密安全报告、分支保护、CI 检查和社区文件。首个版本先在私有环境审阅，再决定公开时间。
- 官网部署后验证 HTTPS、深层路由、规范地址、下载大小及校验值，再移除 README 的预告。网站仅需静态目录。
- npm 单独决策。当前工作区和组件包均保留 `private: true`。发布前确认包名、权限、来源证明和最终文件清单，单独审核可发布包的配置。不要解除工作区的保护。

CI 仅执行验证。所有推送、部署、打标签、创建 Release 和 npm 发布均需另行确认。
