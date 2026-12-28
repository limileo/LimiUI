import { siteText } from './language';
const common = [
  ['height', 'number | string', siteText("默认宽高比 1.9∶1。可指定像素数或 CSS 高度，宽度始终跟随容器。", "Default aspect ratio is 1.9 to 1. Provide pixels or a CSS height. Width follows the container.")],
  ['color', 'string', siteText("默认取主题前景色。可传 CSS 颜色，例如 var(--limi-chart-indigo)。", "CSS color. Defaults to the current foreground color.")],
  ['speed', 'number', siteText("速度倍率，默认 1，范围 0 到 3。设为 0 时定格。", "Speed multiplier from 0 to 3. Defaults to 1. Set 0 to freeze.")],
  ['paused', 'boolean', siteText("暂停并保留当前画面。恢复后接着播放，隐藏或离屏时自动暂停。", "Pause on the current frame and resume from there. Automatically pauses offscreen or when hidden.")],
  ['interactive', 'boolean', siteText("默认关闭。开启后轻微跟随鼠标或笔，不拦截触屏滚动。减少动态效果时关闭。", "Follow mouse or pen movement without blocking touch scrolling. Off by default and disabled under reduced motion.")],
  ['label', 'string', siteText("有内容含义时填写图像说明。默认作为装饰，读屏软件会跳过。", "Describe meaningful images. Decorative images are skipped by screen readers by default.")],
  ['className / style', 'string / CSSProperties', siteText("应用在画布上。作为绝对定位背景时，建议关闭 interactive。", "Applied to the canvas. Turn off interactive for absolutely positioned backgrounds.")],
] as const;

export const sceneDocs = {
  'dot-globe': {
    name: 'DotGlobe', title: '点阵地球',
    description: '用陆地点阵和跨城航线展示全球连接。地平线视角适合首页横幅，完整球体适合展示节点分布。移动指针可调整视角。',
    props: [
      ['variant', "'horizon' | 'sphere'", siteText("默认 horizon 展示地平线，下沿渐隐。sphere 显示完整地球。", "Defaults to horizon with a faded lower edge. Use sphere for a complete globe.")],
      ['longitude', 'number', siteText("初始中央经线，默认东经 102°，范围 −180° 到 180°。", "Initial central meridian in degrees from −180 to 180. Defaults to 102° east.")],
      ['routes', 'GlobeRoute[]', siteText("每条航线含 from 和 to，按 [纬度, 经度] 填写角度。默认使用示例航线，传 [] 仅绘制陆地。最多 48 条。", "Each route uses from and to coordinates in degrees as [latitude, longitude].")],
      ...common,
    ],
  },
  'particle-wave': {
    name: 'ParticleWave', title: '粒子波浪',
    description: '远处的点更密，近处的点更亮。适合语音入口和生成等待页，可根据输入强度调整起伏。移动指针可改变波峰位置。',
    props: [
      ['amplitude', 'number', siteText("波浪起伏幅度，默认 1，范围 0 到 1.5。设为 0 时铺平点阵。", "Wave amplitude from 0 to 1.5. Defaults to 1. Set 0 for a flat field.")],
      ...common,
    ],
  },
  'orbit-core': {
    name: 'OrbitCore', title: '轨道核心',
    description: '多条轨道绕点阵球核运行，前后交错。适合智能体调度或多模型协作场景。移动指针可改变轨道倾角。',
    props: [
      ['rings', 'number', siteText("独立轨道数，默认 4，范围 1 到 6。每条轨道的倾角和运行速度不同。", "Number of orbits from 1 to 6. Defaults to 4. Each has its own angle and speed.")],
      ...common,
    ],
  },
  'beam-flow': {
    name: 'BeamFlow', title: '数据汇流',
    description: '信号从左侧通道汇入处理节点，再从右侧分发。适合 API 网关、路由和数据处理页面。移动指针可引导中心节点。',
    props: [
      ['lanes', 'number', siteText("两侧各自的通道数，默认 7，范围 2 到 13。每个信号到达端点时触发一次扩散。", "Channels per side from 2 to 13. Defaults to 7. Each signal pulses at the endpoint.")],
      ...common,
    ],
  },
} as const;
