# LimiUI

简体中文 · [English](README.en.md) · [路线图](ROADMAP.md) · [更新记录](CHANGELOG.md)

![LimiUI 首页和组件预览](docs/assets/limiui-zh.png)

**LimiUI — 为现代数字产品打造的极简 React 组件库。**

提供 89 个组件、14 个组合模块与 12 个页面模板，适用于 AI 产品、效率工具、数据看板、办公与创意应用。

**[组件文档](ui/README.md) · [设计规范](ui/STYLE.md) · [动效规范](ui/MOTION.md) · [插画库](ui/ILLUSTRATIONS.md) · [参与贡献](CONTRIBUTING.md)**

[ui.limi.art](https://ui.limi.art) 是预定官网，尚未部署。当前请使用本地站点或离线文件。

## 在本地预览

需要 Node.js 22 或更高版本和 npm。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

浏览器打开 [LimiUI](http://127.0.0.1:3101/)。首次运行会构建文档和可下载的示例工程。默认使用本地模拟数据，无需账号、数据库或模型密钥。修改源码后重新构建，刷新页面查看变化。

- `/components` 可切换预览和源码，查看属性说明。
- `/blocks/composer` 演示附件、工作区、权限、推理强度和语音操作。
- `/templates/research` 使用 8 份虚构访谈，演示读取授权、流式生成、核对来源和导出笔记。
- `/templates` 提供 AI 工作区、工作流、可视化看板、产品主页与着陆页。

使用顶部或首页页脚的语言菜单切换中英文，或用 `?lang=en` 和 `?lang=zh` 分享指定语言的页面。组件预览、设计与动效规范、组合模块和模板共享语言设置。

## 在 React 应用中使用

运行 `npm run build`，将 `build/ui/limiui-0.20.0.tgz` 复制到应用根目录，然后安装。组件包使用 ESM，带 TypeScript 声明，支持 React 18.2 至 19。

```sh
npm install ./limiui-0.20.0.tgz
```

```tsx
import 'limiui/styles.css';
import { Button, InputGroup } from 'limiui';

export function ProjectForm() {
  return (
    <form>
      <InputGroup label="项目名称" name="project" required />
      <Button type="submit">创建项目</Button>
    </form>
  );
}
```

组件默认使用简体中文。用 `LimiProvider` 切换内置提示、日期和读屏标签。在页面或局部容器上同步设置 `lang` 以应用相应的字阶与行高。业务文案可通过 `useLimiLocale().localize('联网搜索', 'Web search')` 选择，局部组件可用 `messages` 自定义内置提示。用户输入与文件名保持原样。

```tsx
import { DatePicker, LimiProvider } from 'limiui';

export function Schedule() {
  return (
    <div lang="en-US">
      <LimiProvider locale="en-US" messages={{ '选择日期': 'Pick a date' }}>
        <DatePicker />
      </LimiProvider>
    </div>
  );
}
```

图标从 `limiui/icons` 引入。使用 `limiui/blocks` 时，请在基础样式后引入 `limiui/blocks.css`。

## 构建与验证

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 输出组件包、文档、图标、插画和五套示例工程 |
| `npm start` | 预览已构建的文档站，可通过环境变量 `PORT` 指定端口 |
| `npm test` | 重新构建并运行组件、示例和分发测试 |
| `npm run check` | 检查类型与测试，在隔离目录安装模板，验证 React 18、React 19、Vite 和 Next.js |
| `npm run test:size` | 测量网站脚本、样式与单组件引入的 gzip 体积，已包含在 `npm run check` |
| `npm run test:browsers` | 构建后运行三种浏览器、组件文档、独立模板与无障碍测试。首次执行前运行 `npx playwright install chromium firefox webkit` |
| `npm run test:locales -- webkit` | 单独检查 WebKit 下的语言切换、弹层和七种宽度，可替换为 chromium 或 firefox |
| `npm run release:check` | 检查版本号、源码和打包文件、下载路径、大小与校验值 |

[验证范围和体积基线](docs/quality.md)记录各项检查覆盖的场景与限制。静态官网在打开代码时加载对应源码，部署请保留完整的 `assets/` 目录。

构建产物位于 `build/ui/`。双击 `index.html` 查看离线文档，或将 `site/` 的内容部署到静态站点根目录。下载文件清单与校验值位于 `manifest.json`。完整验证需要能访问 npm 或已缓存依赖。

静态托管到子目录时使用 `LIMI_BASE_PATH=/LimiUI npm run build`，运行 `npm start` 在本地预览该路径，部署时将 `site/` 内容挂载到 `/LimiUI/`。根域名部署时省略该变量。详见[发布检查](RELEASING.md)。

## 项目结构

- [src/components/ui](src/components/ui) 包含公开组件、组合模块、图标、样式与设计变量。
- [ui](ui) 包含文档站、案例、模板和组件包清单。
- [scripts](scripts) 负责编译、打包、本地预览和消费端验证。
- [tests/ui](tests/ui) 维护组件交互语义、导出与发布边界的回归测试。

在提交 Issue 或 PR 前请阅读[行为准则](CODE_OF_CONDUCT.md)。请通过[安全报告流程](SECURITY.md)私下反馈安全问题。

## 许可与素材

项目采用 [MIT 许可](LICENSE)。第三方依赖与地理数据来源见 [第三方声明](THIRD_PARTY_NOTICES.md)。示例头像为专门生成的虚构人物。
