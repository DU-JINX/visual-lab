# Visual Lab

个人视觉动效、微交互与前端创意源码合集。每个作品独立存放于编号子目录中，原则上保持零依赖或极简技术栈，开箱即看、方便拆解复用。

## 作品索引

| 编号 | 作品名称 | 路径 | 技术栈 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `01` | **18 Minimalist Loaders** | [`01-minimalist-loaders/`](./01-minimalist-loaders/) | HTML + SVG + Vanilla JS | 高还原复刻 Ramin Nasibov 的 18 款瑞士极简几何 Loader，含 1:1 无缝横滚舞台、6×3 全览与单模块独立 HTML 导出 |
| `02` | **54 Endless Loading** | [`02-endless-loading/`](./02-endless-loading/) | HTML + SVG + Vanilla JS | 1:1 完整复刻 Ramin Nasibov《endless loading》6×9 共 54 款暗黑几何动效矩阵，支持纯黑原版/暖石浅色双主题与单模块独立 HTML 导出 |
| `03` | **18 Minimal Loading** | [`03-minimal-loading/`](./03-minimal-loading/) | HTML + SVG + Vanilla JS | 纯黑白灰代码复刻 Ramin Nasibov《minimal loading》18 款数学、物理与光学干涉动效，含 19.8s 原片分步舞台与独立 HTML 导出 |
| `04` | **AI Thinking Orbs** | [`04-thinking-orbs/`](./04-thinking-orbs/) | HTML + Canvas 2D + Vanilla JS | 零依赖实现 9 款 AI Agent 语义思考球，支持点阵/等高线双形态、64px/24px 双密度实景对照、鼠标悬停弹性交互与单模块独立 HTML 导出 |
| `05` | **36 Dot-Matrix Thinking** | [`05-dot-matrix-thinking/`](./05-dot-matrix-thinking/) | HTML + Canvas 2D + Vanilla JS | 纯代码复刻 6×6 共 36 款霓虹点阵 AI 思考矩阵，支持 5×5 / 7×7 / 9×9 分辨率、六大流派筛选、双主题切换与单模块独立 HTML 导出 |
| `06` | **80 Jiggicons** | [`06-jiggicons/`](./06-jiggicons/) | HTML + SVG + Web Audio + Vanilla JS | 完整收录 Jiggicons 官方 80 款免费商用动态图标，支持 Tonal / Duotone / Outline / Solid / Glass 五种风格、原片柔彩配色、弹簧物理动效、空间立体声音效与一键 SVG 导出 |
| `07` | **12 Aura Clash UI** | [`07-aura-clash-ui/`](./07-aura-clash-ui/) | HTML + WebGL2 + Canvas 2D + Web Audio | 完整收录并离线重构 Aura Clash UI 全部 12 款动漫格斗风 Web 交互控件（MIT），支持三元素色系、日夜双主题、12fps 日漫一拍二、全员连招演示与居中弹窗独立源码导出 |

## 本地预览

- **双击直开**：直接用浏览器打开根目录 [`index.html`](./index.html) 即可浏览全部作品索引并跳转进入各子作品。
- **静态服务预览**：
  ```bash
  python3 -m http.server 8765
  # 访问 http://127.0.0.1:8765/
  ```

## 新增作品规范

1. 在仓库根目录创建递增编号目录（例如 `02-kinetic-typography/`），内部使用相对路径确保 `file://` 与 GitHub Pages 均可直接打开。
2. 在 [`works.js`](./works.js) 中追加一条作品元信息，根目录 [`index.html`](./index.html) 将自动渲染新作品卡片。
