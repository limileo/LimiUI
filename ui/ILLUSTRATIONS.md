# LimiUI 场景插画

悬浮助手由白色机身、黑色面屏与双眼组成。视线和侧倾传达状态，道具交代场景。空页面用一句话说明发生了什么，需要用户操作时，紧接着给出最有用的一步。

基础形象直接使用 `<Illustration />`，对应 `assistant.svg` 和 `assistant.motion.svg`。以下 20 个场景可用 `<Illustration name="search" />` 单独展示，也可交给 `<Empty scene="search" />` 同时显示标题和说明。

## 选用场景

| 场景 | 文件名 | 画面与动作 |
| --- | --- | --- |
| 空文件夹 | `folder` | 助手从文件夹后探出面屏 |
| 搜索无结果 | `search` | 放大镜左右扫视 |
| 筛选无结果 | `filter` | 几何块在漏斗上方错落弹起 |
| 空收件箱 | `inbox` | 信封滑入收件盘 |
| 回收站 | `trash` | 桶盖轻轻掀起 |
| 新对话 | `chat` | 气泡弹出，三个提示点接续起伏 |
| 空相册 | `images` | 拍立得里的太阳升起 |
| 上传文件 | `upload` | 纸飞机沿虚线方向起飞 |
| 暂无收藏 | `favorites` | 星标轻转，双眼弯起 |
| 空草稿箱 | `drafts` | 铅笔写下第一笔 |
| 暂无通知 | `notifications` | 铃铛轻摆，双眼闭合 |
| 浏览记录 | `history` | 表针绕中心归位 |
| 邀请成员 | `team` | 两个助手靠近，互相示意 |
| 全部完成 | `complete` | 助手轻轻上浮，旗子展开 |
| 空日程 | `calendar` | 日历纸沿装订边展开 |
| 网络断开 | `offline` | 插头分离，信号线闪现 |
| 无访问权限 | `locked` | 锁身轻摇后停稳 |
| 页面走失 | `not-found` | 路牌转动，面屏略微侧倾 |
| 加载失败 | `error` | 警示标记轻摇后停稳 |
| 系统维护 | `maintenance` | 扳手围绕柄端转动 |

## 使用

- ZIP 的 `static/` 提供透明背景的纯矢量稿，所有颜色已转成固定值。用于设计工具、截图和静态页面。
- `motion/` 提供自带 CSS 的 SVG，支持独立打开或用 `<img>` 引用。默认播放一次，响应系统的减少动态效果偏好。编辑器不支持动画时可直接用静态稿。
- 安装组件包后，文件路径为 `limiui/illustrations/search.svg` 和 `limiui/illustrations/search.motion.svg`。React 组件可自动响应 LimiUI 的 `data-theme="dark"` 与 `data-motion="reduced"`。
- 预设文案为中文。请根据实际业务替换说明和操作，尤其是回收站保留机制、申请权限的方式和重试条件。优先提供一个明确的恢复操作。正在加载时使用加载反馈。
- 插画与同义文字并列时，外链图片使用空的 `alt`。独立说明状态时提供可读的 `alt` 或 `aria-label`。

```tsx
import 'limiui/styles.css';
import { Button, Empty, Illustration } from 'limiui';

export function SearchEmpty({ reset }: { reset: () => void }) {
  return (
    <Empty scene="search">
      <Button variant="secondary" onClick={reset}>清空搜索</Button>
    </Empty>
  );
}

export function WelcomeArt() {
  return <Illustration name="chat" size={224} aria-label="开始新对话" />;
}
```

## 绘制与动效

1. 画布为 224 × 160，地面基线在 y = 134。尺寸按宽度等比缩放，表格与弹窗用 98px，卡片用 168px，独立页面用 224px。
2. 复用 `Assistant` 的连续圆角外壳与面屏。机身约 113 × 80 个画布单位，基础姿态为 −5°。双眼各宽 8、高 20，中心距 26。以白色机身、黑色面屏和中性灰道具保持统一，深色下提亮独立的深色细节。道具默认线宽 1.8，端点与转角保持圆润。渐变由当前 SVG 的 `defs` 提供，每个实例独立引用。
3. 每幅插画用一个主要动作说明状态。基础助手与搜索场景在约 1/3 处侧倾，约 2/3 处回看，再眨眼归位。按 `--limi-ease-standard` 和 `--limi-time-illustration` 播放一轮，时长 1850 ms。对话提示点依次延后 90 和 200 ms。保持文字和操作固定。首尾和中间帧都要检查道具是否遮挡双眼，以及运动是否越出画布。
4. 新增场景在 `src/components/ui/illustrations/` 复用角色与色板，在 `illustration.tsx` 登记绘图与默认文案，在 `illustration.css` 定义局部动作。在 `ui/illustrations.tsx` 补充分类和名称，运行 `npm run test:ui`。构建会自动生成两种 SVG 和整套压缩包。
