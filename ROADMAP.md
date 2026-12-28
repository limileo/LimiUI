# LimiUI 路线图 · Roadmap

版本号用于组织工作，未约定公开日期。历史变化见[更新记录](CHANGELOG.md)。

## 0.19 与 0.20 · 基础能力 / Foundations

支持组件与文档的中英文切换、离线预览和静态子路径。引入跨浏览器交互验证、键盘与无障碍检查和单组件体积预算。详见[验证范围](docs/quality.md)。

These local builds introduced localization, offline previews, subdirectory builds, browser checks and bundle budgets.

## 0.21 · 文档与开发者体验 / Documentation and developer experience

这一版重点是从源码构建、接入应用、调整设计和语言、调试流式请求与升级验证。中英文入口分别见 [README](README.md) 和 [English README](README.en.md)。

This version added bilingual guides, runnable Vite and Next.js examples, documentation checks and migration guidance.

## 公开预览前 / Before public preview

- 确认维护渠道、私密安全反馈和默认分支检查。复核提交历史、授权与素材。
- 在真实设备和读屏工具中复核交互，邀请首次接触项目的开发者按指南独立接入。
- 仓库公开、官网部署和 npm 发布分别决策。官网上线后再验证下载、深层路由、分享和多语言链接。

Review maintenance, reporting, repository history, attribution and branch checks. Test with physical devices, screen readers and new users. Repository visibility, hosting and package publication are separate decisions.

## 1.0 · 接口维护 / API maintenance

审核公开导出、主题变量、文案键和迁移策略。若发布到 npm，先确认包名、所有权、发布权限和包内容，保留离线安装方式。

Review public exports, tokens, message keys and migration policy. Verify registry ownership and package contents before any npm release. Preserve offline installation.
