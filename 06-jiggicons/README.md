# 06 · 80 Jiggicons（弹簧物理动效 + 空间音效免费图标集）

完整接入并展示 Adrian Abelarde 创作的 **Jiggicons**（`jiggicons@0.1.2`）官方 **80 款免费商用动态图标**，零外部依赖、支持 `file://` 直接双击打开与 GitHub Pages 静态部署。

## 核心特性

- **5 种视觉风格实时切换**：`Tonal`（默认柔彩双调，复刻原视频质感）、`Duotone`、`Outline`、`Solid`、`Glass`。
- **3 种配色模式**：
  - **原片柔彩（Pastel）**：为 80 款图标按语义匹配柔和马卡龙色板。
  - **极简黑灰（Mono）**：还原 `jiggicons.com/library` 官方单色双调展示。
  - **自定义色（Custom）**：支持快捷主题色板与任意拾色器预览。
- **原版物理弹簧动效 + Web Audio 空间拟音**：保留官方骨骼层级动画（Web Animations API）与实时物理建模的双声道空间音频合成（黄铜、木质、玻璃、纸张、水滴、心跳等 20 种拟音材质），并支持一键「波浪演示」。
- **17 个官方分类 + 中英文双语实时检索**：同时支持按英文名、ID、中文译名及别名（如 `铃铛`、`火箭`、`AI`、`日历`）快速检索。
- **居中详情检视与一键导出**：点击任意图标弹出居中 Modal，支持放大试玩试听、切换尺寸与 `currentColor`、直接下载 `.svg` 文件，以及复制纯 SVG / `<jigg-icon>` CDN / `npm` CLI 调用代码。

## 目录结构

```text
06-jiggicons/
├── index.html               # 独立画廊入口（可直接双击打开）
├── README.md                # 说明与授权声明
├── styles/
│   └── main.css             # Visual Lab 统一画廊风格样式（正文 >= 18px，标签 >= 16px）
└── js/
    ├── jiggicons-runtime.js # 官方 jiggicons@0.1.2 物理动效与空间音频运行时（MIT）
    ├── jiggicons-data.js    # 80 款官方免费图标完整数据 + Tonal 变体 + 中文索引
    ├── preview-icons.js     # Visual Lab 首页 4 格实时缩略动效轻量模块
    ├── snippet-builder.js   # SVG / HTML CDN / npm 代码生成与文件下载工具
    └── app.js               # 画廊筛选、波浪演示与居中详情弹窗控制器
```

## 授权说明

- **运行时代码（`jiggicons-runtime.js` 核心引擎）**：遵循 MIT License，Copyright (c) 2026 Adrian Abelarde。
- **80 款免费图标图形、动效与音效**：源自 [jiggicons.com](https://jiggicons.com) 官方免费集，遵循 [Jiggicons Terms](https://jiggicons.com/terms) —— 可免费用于无限个人与商业项目（含客户项目、无需署名），禁止将图标本身作为图标包、字体、插件或模板二次转售或分发。
