# 07 · 12 Aura Clash UI（动漫格斗风 WebGL2 交互控件库）

完整收录并离线重构 Justin Finkelman（`@crtvTeknologist`）开源的 **Aura Clash UI** 全部 **12 款动漫格斗风 Web 交互控件**。全部视觉特效均由纯代码实时绘制（WebGL2 气焰/光束/雷霆/漩涡着色器 + Canvas2D 作画闪击碎块 + SVG 日漫拟声字效），已适配为 Visual Lab 零依赖经典脚本模式，支持 `file://` 直接双击打开与 GitHub Pages 静态托管。

## 核心特性

- **12 款实机交互自定义元素（Custom Elements）**：
  1. `01 · Button`（`<aura-button>`）：长按压力环聚气，松手触发黑白 Impact Frame 与「ドゴォン!」冲击波。
  2. `02 · Slider`（`<aura-slider>`）：双束能量波中心僵持对轰，拖向两端击碎对手光束。
  3. `03 · Progress`（`<aura-meter>`）：LV.1 → LV.2 → LV.3 MAX 三阶递进爆气、地裂飘带与全景雷暴。
  4. `04 · Checkboxes`（`<aura-checkbox>`）：三连任务交互——完美弹反、六边形护盾碎晶与 `ALL CLEAR` 清场横幅。
  5. `05 · Toggle`（`<aura-toggle>`）：五重残影高速瞬步、音爆气浪与过载轨道环，关闭时化烟熄灭。
  6. `06 · Tabs`（`<aura-tabs>`）：弧形能量剑气横扫切页，点燃烈焰/雷电/虚空三态光环。
  7. `07 · Text input`（`<aura-input>`）：聚焦浮石聚气、逐键迸射光标火星累计 COMBO、回车施放终结技。
  8. `08 · Radio group`（`<aura-radio>`）：双道追踪气弹螺旋命中目标单选圆点并绽放属性火花穹顶。
  9. `09 · Hold to confirm`（`<aura-hold>`）：长按绘制符文法阵并触发引力坍缩，满 100% 引爆弹坑与「完了!」印章。
  10. `10 · Notification`（`<aura-toast>`）：斜向眼神特写 Cut-in 登场与燃烧边框，关闭时一刀斜斩为二。
  11. `11 · File dropzone`（`<aura-dropzone>`）：悬停点亮五角星墨焰符文，投放后五束激光锁定锻造成晶体。
  12. `12 · Copy button`（`<aura-copy>`）：悬停接地雷环蓄势，点击劈出巨型发光 Z 字雷刃并写入剪贴板。
- **全局视觉与动效联动**：一键切换 **Arcane 秘紫 / Thunder 雷金 / Solar 烈焰** 三大元素色系、**暖纸日间 / 午夜道场** 双主题、**60fps 丝滑 / 12fps 日漫一拍二定格** 帧率、**WebGL 玻璃折射背景场** 以及 **全员连招演示**。
- **双模音效体系**：HTTP/静态托管环境下自动加载 28 条轻量 MP3 采样音效（总计 668 KB）；`file://` 双击离线打开时自动跳过网络请求、零控制台报错并无缝启用内置 Web Audio 实时合成音效。
- **居中聚焦弹窗与代码导出**：点击任意控件卡片右上角图标弹出居中 Modal（无损移入活体控件，零 WebGL 层泄漏），支持放大试玩、查看属性/方法/事件速查，以及一键复制或下载单文件独立 `.html` 演示。

## 目录结构

```text
07-aura-clash-ui/
├── index.html               # 独立画廊入口（支持 file:// 双击直开与静态托管）
├── README.md                # 作品说明与 MIT 授权声明
├── styles/
│   └── main.css             # 双主题与三元素联动样式（正文 >= 18px，标签 >= 16px，严禁抽屉）
├── sounds/
│   └── *.mp3                # 28 条轻量转码采样音效（112kbps MP3，共 668 KB）
└── js/
    ├── aura-clash-runtime.js # 离线经典脚本版 Aura Clash 运行时（12 款 WebGL2/Canvas2D 控件，MIT）
    ├── controls-data.js      # 12 款控件中英文元数据、API 速查与连招触发器
    ├── snippet-builder.js    # 独立 HTML / 组件调用 / 本地离线 / shadcn CLI 代码生成器
    ├── preview-aura.js       # Visual Lab 首页 4 格轻量 Canvas 2D 实时预览适配器
    └── app.js                # 画廊筛选、连招编排与居中聚焦弹窗主控制器
```

## 授权说明

- 核心控件运行时（`js/aura-clash-runtime.js`）与采样音效包（`sounds/*.mp3`）源自开源项目 [finktheartist/aura-clash-ui](https://github.com/finktheartist/aura-clash-ui)，遵循 **MIT License**，Copyright (c) 2026 Justin Finkelman。
