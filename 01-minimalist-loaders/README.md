# 18 Minimalist Loaders — 纯代码高还原复刻

基于品牌与视觉设计师 **Ramin Nasibov**（`@RaminNasibov`）的 `loaders animation` 作品，使用 **纯 HTML + SVG + 零依赖原生 JS** 完整复刻全部 18 款极简几何 Loader 动效。

## 特性一览

- **零依赖、双击即看**：直接浏览器打开 `index.html`（兼容 `file://` 与 `http://`），无需任何打包构建工具。
- **双模式自由切换**：
  - **1:1 无缝横滚舞台**：严格还原原视频 6 列 × 3 行纵向编号、16 秒一轮无缝横向滚动舞台，支持独立锁定横滚。
  - **18 宫格总览画廊**：一次性对比审视全部 18 个动效。
- **单卡片聚焦与代码导出**：点击任意卡片弹出居中聚焦视窗，支持 `0.5x / 1x / 1.5x / 2x` 倍速调节、逐帧前进/回退，并可一键复制任意单个 Loader 的独立可运行 HTML 代码。
- **全模块化架构**：每个 Loader 均为独立文件（`js/loaders/01-syncing.js` ~ `18-downloading.js`），通过 `LoaderRegistry` 统一时钟驱动。

## 目录结构

```text
.
├── index.html                  # 主入口页面
├── styles/
│   └── main.css                # 暖石极简视觉系统（#E7E6E0 / #F6F7F2 / #1A1A17 / #FF6214）
└── js/
    ├── svg-utils.js            # 公共 SVG 绘制、缓动曲线与几何运算工具库
    ├── registry.js             # Loader 注册中心与统一 rAF 时钟调度器
    ├── snippet-builder.js      # 单 Loader 独立 HTML 代码导出器
    ├── app.js                  # 双模式切换、横滚控制与居中弹窗控制器
    └── loaders/                # 18 个独立 Loader 动效模块（01–18）
```
