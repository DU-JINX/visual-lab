/**
 * Visual Lab 作品清单配置文件。
 * 新增视觉源码子目录后，仅需在此数组追加一条记录，根目录索引页即可自动展示。
 */
(function initVisualLabWorks(globalScope) {
  'use strict';

  /**
   * 全部已收录视觉作品列表。
   *
   * @type {Array<{
   *   index: string,
   *   slug: string,
   *   title: string,
   *   titleZh: string,
   *   path: string,
   *   date: string,
   *   tags: Array<string>,
   *   description: string,
   *   previewTheme?: 'light'|'dark',
   *   previewLoaderIds?: Array<string>
   * }>}
   */
  const WORKS = [
    {
      index: '01',
      slug: '01-minimalist-loaders',
      title: '18 Minimalist Loaders',
      titleZh: '极简几何 Loader 动效集',
      path: './01-minimalist-loaders/index.html',
      date: '2026-11',
      tags: ['SVG', 'Vanilla JS', '18 Modules', 'Micro-interaction'],
      description:
        '高还原纯代码复刻 Ramin Nasibov 的 18 款极简工业风 Loader 动效。支持 1:1 原视频无缝横滚舞台、6×3 全览画廊、倍速/逐帧检视及单模块独立 HTML 导出。',
      previewTheme: 'light',
      previewLoaderIds: ['syncing', 'unpacking', 'building', 'downloading'],
    },
    {
      index: '02',
      slug: '02-endless-loading',
      title: '54 Endless Loading',
      titleZh: '无尽加载 · 54 款几何微交互矩阵',
      path: './02-endless-loading/index.html',
      date: '2026-12',
      tags: ['SVG', 'Vanilla JS', '54 Modules', '6×9 Matrix', 'Dual Theme'],
      description:
        '1:1 纯代码复刻 Ramin Nasibov《endless loading》6×9 共 54 款暗黑几何微交互矩阵。默认还原黑底珊瑚橙流光海报舞台，支持一键切换暖石浅色主题、流派筛选与单模块独立 HTML 导出。',
      previewTheme: 'dark',
      previewLoaderIds: ['pendulum-arc', 'planetary-orbit', 'gyro-swoop', 'hyperboloid-twist'],
    },
    {
      index: '03',
      slug: '03-minimal-loading',
      title: '18 Minimal Loading',
      titleZh: '极简黑白数学与物理动效集',
      path: './03-minimal-loading/index.html',
      date: '2026-12',
      tags: ['SVG', 'Vanilla JS', '18 Modules', 'Math & Physics'],
      description:
        '纯黑白灰代码复刻 Ramin Nasibov《minimal loading》18 款数学、物理与光学干涉动效。支持 19.8s 原片分步横滑舞台、18 宫格画廊与单模块独立 HTML 导出。',
      previewTheme: 'light',
      previewLoaderIds: ['pendulum', 'lissajous', 'moire', 'helix'],
    },
    {
      index: '04',
      slug: '04-thinking-orbs',
      title: 'AI Thinking Orbs',
      titleZh: '9 款 Agent 语义思考球',
      path: './04-thinking-orbs/index.html',
      date: '2026-12',
      tags: ['Canvas 2D', 'Vanilla JS', '9 AI Verbs', 'Dots & Contour'],
      description:
        '零依赖纯 Canvas 2D 实现 9 种 AI Agent 语义思考态（working / searching / solving / listening / connecting / weaving / composing / breathing / shaping），支持点阵/等高线双形态、64px/24px 双密度实景对照、鼠标悬停弹性交互与单模块独立 HTML 导出。',
      previewTheme: 'dark',
      previewLoaderIds: ['orb-searching', 'orb-solving', 'orb-weaving', 'orb-shaping'],
    },
    {
      index: '05',
      slug: '05-dot-matrix-thinking',
      title: '36 Dot-Matrix Thinking',
      titleZh: '6×6 霓虹点阵思考矩阵',
      path: './05-dot-matrix-thinking/index.html',
      date: '2026-12',
      tags: ['Canvas 2D', 'Vanilla JS', '36 Modules', '6×6 Matrix'],
      description:
        '纯 Canvas 2D 复刻 6×6 共 36 款 AI 点阵思考动效矩阵，涵盖波纹、螺旋、行波、几何、轨道与神经场域六大流派，支持 5×5 / 7×7 / 9×9 点阵密度、霓虹/单色与深浅双主题切换及单模块独立 HTML 导出。',
      previewTheme: 'dark',
      previewLoaderIds: ['dm-radial-ripple', 'dm-spiral-vortex', 'dm-quantum-cross', 'dm-twin-orbit'],
    },
    {
      index: '06',
      slug: '06-jiggicons',
      title: '80 Jiggicons',
      titleZh: '80 款弹簧动效与空间音效图标集',
      path: './06-jiggicons/index.html',
      date: '2026-12',
      tags: ['SVG', 'Web Audio', '80 Icons', '5 Styles', 'Spring Motion'],
      description:
        '完整收录 Adrian Abelarde 的 Jiggicons 官方 80 款免费商用动态图标，支持 Tonal / Duotone / Outline / Solid / Glass 五种风格、原片柔彩与极简黑灰配色、Web Audio 空间拟音、17 类中英文检索与一键 SVG 导出。',
      previewTheme: 'light',
      previewLoaderIds: ['jigg-heart', 'jigg-bell', 'jigg-rocket', 'jigg-confetti'],
    },
    {
      index: '07',
      slug: '07-aura-clash-ui',
      title: '12 Aura Clash UI',
      titleZh: '动漫格斗风 WebGL2 交互控件库',
      path: './07-aura-clash-ui/index.html',
      date: '2026-12',
      tags: ['WebGL2', 'Canvas 2D', 'SVG SFX', '12 Controls', 'MIT'],
      description:
        '完整收录并离线重构 Justin Finkelman 的 Aura Clash UI 全部 12 款动漫格斗风交互控件（按钮、对波滑块、三阶能量槽、弹反复选、瞬步开关、剑气页签等），支持三元素配色、午夜道场双主题、12fps 日漫一拍二、全员连招演示与居中弹窗独立 HTML 导出。',
      previewTheme: 'dark',
      previewLoaderIds: ['aura-button', 'aura-slider', 'aura-meter', 'aura-copy'],
    },
  ];

  globalScope.VisualLabWorks = Object.freeze(WORKS);
}(window));
