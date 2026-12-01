/**
 * 02 Endless Loading — 公共 SVG 渲染、双主题色板、3D 投影与彗星拖尾工具库。
 * 支持「原帖纯黑暗色（dark）」与「Visual Lab 暖石浅色（light）」实时无损切换，
 * 并保持零外部依赖，便于单模块一键导出独立可运行 HTML。
 */
(function initEndlessUtils(globalScope) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * 画布几何基准常量（统一采用 120×120 正方形坐标系，中心为 60,60）。
   */
  const GEOM = Object.freeze({
    viewSize: 120,
    cx: 60,
    cy: 60,
    strokeThin: 1.55,
    strokeMid: 1.95,
    strokeBold: 2.45,
  });

  /**
   * 双主题调色板定义：
   * - dark: 1:1 采样自 Ramin Nasibov「endless loading」原帖视频（纯黑底 + 暖象牙细线 + 珊瑚蜜桃橙光晕拖尾）
   * - light: 对齐 Visual Lab 暖石极简体系（暖石米白卡片 + 碳黑线条 + 瑞士朱橘焦点）
   */
  const THEMES = Object.freeze({
    dark: Object.freeze({
      name: 'dark',
      canvasBg: '#050507',
      stageBg: '#08080B',
      cardBg: '#0D0D12',
      ink: '#F5EFEA',
      inkSoft: '#9E958E',
      track: '#282427',
      accent: '#FF8A5B',
      accentHot: '#FFB691',
      accentDeep: '#C94E22',
      headCore: '#FFF7F2',
      glowAlpha: 0.25,
    }),
    light: Object.freeze({
      name: 'light',
      canvasBg: '#E7E6E0',
      stageBg: '#EFECE6',
      cardBg: '#F6F7F2',
      ink: '#1A1A17',
      inkSoft: '#6F6E67',
      track: '#D8D7D0',
      accent: '#FF6214',
      accentHot: '#FF8345',
      accentDeep: '#D94B06',
      headCore: '#FF6214',
      glowAlpha: 0.16,
    }),
  });

  /** @type {'dark'|'light'} 当前激活的主题键名 */
  let activeThemeName = 'dark';

  /** @type {number} 页面内唯一 SVG ID 递增计数器 */
  let uniqueIdCounter = 0;

  /**
   * 获取当前激活主题名称。
   *
   * @returns {'dark'|'light'} 当前主题名
   */
  function getTheme() {
    return activeThemeName;
  }

  /**
   * 切换全局渲染主题色板。
   *
   * @param {'dark'|'light'} themeName - 目标主题名称
   * @returns {object} 切换后的主题色板对象
   */
  function setTheme(themeName) {
    activeThemeName = themeName === 'light' ? 'light' : 'dark';
    return THEMES[activeThemeName];
  }

  /**
   * 获取当前激活的主题色板令牌。
   *
   * @returns {object} 色板令牌对象
   */
  function getPalette() {
    return THEMES[activeThemeName];
  }

  /**
   * 生成页面内唯一的 SVG 元素 ID。
   *
   * @param {string} prefix - ID 前缀
   * @returns {string} 唯一 ID 字符串
   */
  function nextUid(prefix) {
    uniqueIdCounter += 1;
    return `${prefix}-${uniqueIdCounter}`;
  }

  /**
   * 创建指定标签名与属性的 SVG DOM 元素。
   *
   * @param {string} tag - SVG 标签名
   * @param {Record<string, string|number>} [attrs={}] - 属性映射
   * @param {SVGElement|null} [parent=null] - 可选挂载父元素
   * @returns {SVGElement} 新创建的 SVG 元素
   */
  function createEl(tag, attrs = {}, parent = null) {
    const el = document.createElementNS(SVG_NS, tag);
    setAttrs(el, attrs);
    if (parent) {
      parent.appendChild(el);
    }
    return el;
  }

  /**
   * 批量设置 SVG 元素属性。
   *
   * @param {SVGElement} el - 目标 SVG 元素
   * @param {Record<string, string|number>} attrs - 属性键值对
   * @returns {SVGElement} 目标元素自身
   */
  function setAttrs(el, attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value !== undefined && value !== null) {
        el.setAttribute(key, String(value));
      }
    }
    return el;
  }

  /**
   * 创建标准 120×120 根 SVG 画布并清空挂载至指定容器。
   *
   * @param {HTMLElement} container - HTML 宿主容器
   * @param {string} label - 无障碍 aria-label 名称
   * @returns {SVGSVGElement} 根 SVG 元素
   */
  function createRootSvg(container, label) {
    const svg = createEl('svg', {
      viewBox: `0 0 ${GEOM.viewSize} ${GEOM.viewSize}`,
      class: 'loader-svg',
      role: 'img',
      'aria-label': label,
      fill: 'none',
    });
    container.innerHTML = '';
    container.appendChild(svg);
    return svg;
  }

  /**
   * 裁剪数值至闭区间 [min, max]。
   *
   * @param {number} value - 输入数值
   * @param {number} min - 下限
   * @param {number} max - 上限
   * @returns {number} 裁剪结果
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * 线性插值计算。
   *
   * @param {number} a - 起始值
   * @param {number} b - 结束值
   * @param {number} t - 插值权重 [0, 1]
   * @returns {number} 插值结果
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * 非负取模运算，确保结果始终落在 [0, period) 内。
   *
   * @param {number} value - 被取模数值
   * @param {number} period - 周期长度
   * @returns {number} 非负余数
   */
  function mod(value, period) {
    return ((value % period) + period) % period;
  }

  /**
   * 三次平滑阶梯插值（Smoothstep）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 平滑权重
   */
  function smoothstep(t) {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }

  /**
   * 正弦进出缓动（EaseInOutSine）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动结果
   */
  function easeInOutSine(t) {
    const x = clamp(t, 0, 1);
    return -(Math.cos(Math.PI * x) - 1) / 2;
  }

  /**
   * 三次进出缓动（EaseInOutCubic）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动结果
   */
  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  /**
   * 三次减速缓动（EaseOutCubic）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动结果
   */
  function easeOutCubic(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  /**
   * 三次加速缓动（EaseInCubic）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动结果
   */
  function easeInCubic(t) {
    const x = clamp(t, 0, 1);
    return x * x * x;
  }

  /**
   * 在两个十六进制颜色（#RRGGBB）之间执行线性 RGB 插值。
   *
   * @param {string} hexA - 起始色（#RRGGBB）
   * @param {string} hexB - 目标色（#RRGGBB）
   * @param {number} t - 插值权重 [0, 1]
   * @returns {string} rgb(r, g, b) 字符串
   */
  function lerpColor(hexA, hexB, t) {
    const k = clamp(t, 0, 1);
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k);
    const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k);
    const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * k);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  /**
   * 生成极坐标圆弧的 SVG Path 字符串。
   *
   * @param {number} cx - 圆心 X
   * @param {number} cy - 圆心 Y
   * @param {number} radius - 圆弧半径
   * @param {number} startRad - 起始弧度
   * @param {number} endRad - 结束弧度
   * @returns {string} SVG path `d` 属性字符串
   */
  function describeArc(cx, cy, radius, startRad, endRad) {
    const delta = endRad - startRad;
    if (Math.abs(delta) < 0.0001) {
      const px = cx + radius * Math.cos(startRad);
      const py = cy + radius * Math.sin(startRad);
      return `M ${px.toFixed(2)} ${py.toFixed(2)}`;
    }
    const clampedDelta = clamp(delta, -Math.PI * 1.999, Math.PI * 1.999);
    const finalEnd = startRad + clampedDelta;
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(finalEnd);
    const y2 = cy + radius * Math.sin(finalEnd);
    const largeArcFlag = Math.abs(clampedDelta) > Math.PI ? 1 : 0;
    const sweepFlag = clampedDelta >= 0 ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 ${largeArcFlag} ${sweepFlag} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }

  /**
   * 将二维坐标点列拼装为折线或闭合多边形 SVG Path。
   *
   * @param {Array<{x: number, y: number}>} points - 顶点数组
   * @param {boolean} [closed=false] - 是否闭合路径
   * @returns {string} SVG path `d` 字符串
   */
  function pointsToPath(points, closed = false) {
    if (!points.length) {
      return '';
    }
    let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    for (let i = 1; i < points.length; i += 1) {
      d += ` L ${points[i].x.toFixed(2)} ${points[i].y.toFixed(2)}`;
    }
    return closed ? `${d} Z` : d;
  }

  /**
   * 对三维局部坐标执行欧拉角（Y → X → Z）旋转与透视投影。
   *
   * @param {number} x - 局部 X 坐标
   * @param {number} y - 局部 Y 坐标
   * @param {number} z - 局部 Z 坐标
   * @param {number} rx - 绕 X 轴旋转弧度
   * @param {number} ry - 绕 Y 轴旋转弧度
   * @param {number} rz - 绕 Z 轴旋转弧度
   * @param {number} [fov=185] - 透视视距
   * @param {number} [cx=60] - 投影中心 X
   * @param {number} [cy=60] - 投影中心 Y
   * @returns {{x: number, y: number, z: number, scale: number}} 投影屏幕坐标与深度信息
   */
  function project3D(x, y, z, rx, ry, rz, fov = 185, cx = 60, cy = 60) {
    // 1. 绕 Y 轴偏航旋转
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    // 2. 绕 X 轴俯仰旋转
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    // 3. 绕 Z 轴滚转旋转并执行透视缩放
    const cosZ = Math.cos(rz);
    const sinZ = Math.sin(rz);
    const x3 = x1 * cosZ - y2 * sinZ;
    const y3 = x1 * sinZ + y2 * cosZ;
    const scale = fov / Math.max(40, fov - z2);

    return {
      x: cx + x3 * scale,
      y: cy + y3 * scale,
      z: z2,
      scale,
    };
  }

  /**
   * 计算正 n 边形在指定极角处的极径，并支持非整数边数平滑变形（如 3 ↔ 4 ↔ 5 ↔ 6）。
   *
   * @param {number} sidesFloat - 连续边数（>= 3，支持小数插值）
   * @param {number} radius - 外接基准半径
   * @param {number} rotationRad - 整体旋转角（弧度）
   * @param {number} [cx=60] - 中心 X
   * @param {number} [cy=60] - 中心 Y
   * @param {number} [samples=72] - 采样顶点数量
   * @returns {Array<{x: number, y: number}>} 闭合轮廓采样点数组
   */
  function sampleMorphPolygon(sidesFloat, radius, rotationRad, cx = 60, cy = 60, samples = 72) {
    // 1. 拆分整数下界边数与小数过渡权重
    const n0 = Math.max(3, Math.floor(sidesFloat));
    const n1 = n0 + 1;
    const blend = smoothstep(sidesFloat - n0);

    // 2. 按极角均匀采样并在相邻整数正多边形极径之间平滑插值
    const pts = [];
    for (let i = 0; i < samples; i += 1) {
      const localTheta = (i / samples) * Math.PI * 2;
      const sec0 = (Math.PI * 2) / n0;
      const sec1 = (Math.PI * 2) / n1;
      const r0 = (radius * Math.cos(Math.PI / n0)) / Math.cos(mod(localTheta, sec0) - Math.PI / n0);
      const r1 = (radius * Math.cos(Math.PI / n1)) / Math.cos(mod(localTheta, sec1) - Math.PI / n1);
      const r = lerp(r0, r1, blend);
      const worldTheta = localTheta + rotationRad;
      pts.push({
        x: cx + r * Math.cos(worldTheta),
        y: cy + r * Math.sin(worldTheta),
      });
    }
    return pts;
  }

  /**
   * 创建带柔和光晕外圈的发光球体节点（无昂贵滤镜开销，54 实例同屏满帧）。
   *
   * @param {SVGElement} parent - 父级 SVG 分组或根画布
   * @param {number} [radius=3.2] - 核心球体初始半径
   * @returns {{halo: SVGCircleElement, core: SVGCircleElement}} 光晕与核心双圆组合
   */
  function createGlowDot(parent, radius = 3.2) {
    const halo = createEl('circle', { cx: 60, cy: 60, r: radius * 2.35 }, parent);
    const core = createEl('circle', { cx: 60, cy: 60, r: radius }, parent);
    return { halo, core };
  }

  /**
   * 更新发光球体节点的位置、半径、主色与光晕透明度。
   *
   * @param {{halo: SVGCircleElement, core: SVGCircleElement}} dotObj - createGlowDot 返回的对象
   * @param {number} x - 中心 X
   * @param {number} y - 中心 Y
   * @param {number} radius - 核心半径
   * @param {string} coreColor - 核心填充色
   * @param {string} haloColor - 光晕填充色
   * @param {number} [haloAlpha=0.24] - 光晕不透明度
   * @param {number} [coreAlpha=1] - 核心不透明度
   * @returns {void}
   */
  function renderGlowDot(dotObj, x, y, radius, coreColor, haloColor, haloAlpha = 0.24, coreAlpha = 1) {
    const xf = x.toFixed(2);
    const yf = y.toFixed(2);
    setAttrs(dotObj.halo, {
      cx: xf,
      cy: yf,
      r: (radius * 2.45).toFixed(2),
      fill: haloColor,
      'fill-opacity': Math.max(0, haloAlpha * coreAlpha).toFixed(3),
    });
    setAttrs(dotObj.core, {
      cx: xf,
      cy: yf,
      r: radius.toFixed(2),
      fill: coreColor,
      'fill-opacity': clamp(coreAlpha, 0, 1).toFixed(3),
    });
  }

  /**
   * 预分配锥形渐变彗星拖尾分段池（由尾部细暗段到头部粗亮段依次叠放，顶部挂载发光彗核）。
   *
   * @param {SVGElement} parent - 父级 SVG 容器
   * @param {number} [segments=14] - 拖尾分段数量
   * @returns {{segments: Array<SVGLineElement>, head: {halo: SVGCircleElement, core: SVGCircleElement}}} 彗星渲染句柄
   */
  function createComet(parent, segments = 14) {
    const lineList = [];
    // 从尾部到头部倒序挂载 DOM，确保头部高亮粗段自然覆盖在尾部之上
    for (let i = 0; i < segments; i += 1) {
      lineList.push(createEl('line', {
        'stroke-linecap': 'round',
      }, parent));
    }
    const head = createGlowDot(parent, 3.1);
    return { segments: lineList, head };
  }

  /**
   * 根据从头部到尾部排列的轨迹采样点序列，渲染锥形粗细渐变与象牙白→珊瑚橙色彩过渡的彗星。
   *
   * @param {{segments: Array<SVGLineElement>, head: {halo: SVGCircleElement, core: SVGCircleElement}}} comet - 彗星实例
   * @param {Array<{x: number, y: number}>} trailPoints - 长度为 segments+1 的轨迹点（索引 0 为彗核头部）
   * @param {object} palette - 当前主题色板
   * @param {object} [opts={}] - 可选尺寸配置
   * @param {number} [opts.headRadius=3.0] - 彗核半径
   * @param {number} [opts.headWidth=3.9] - 紧邻头部的拖尾起始线宽
   * @param {number} [opts.tailWidth=0.55] - 末端最细线宽
   * @returns {void}
   */
  function renderComet(comet, trailPoints, palette, opts = {}) {
    const segCount = comet.segments.length;
    if (trailPoints.length < 2) {
      return;
    }
    const headRadius = opts.headRadius !== undefined ? opts.headRadius : 3.0;
    const headWidth = opts.headWidth !== undefined ? opts.headWidth : 3.9;
    const tailWidth = opts.tailWidth !== undefined ? opts.tailWidth : 0.55;

    // 1. 沿采样点更新每一段圆头短线：越靠近头部越粗越亮（暖白→珊瑚蜜桃→深橘余晖）
    const usableSegs = Math.min(segCount, trailPoints.length - 1);
    for (let s = 0; s < segCount; s += 1) {
      // DOM 第 0 个元素画最末端，第 segCount-1 个元素画最靠近头部的一段
      const trailIdx = usableSegs - 1 - s;
      const lineEl = comet.segments[s];
      if (trailIdx < 0) {
        setAttrs(lineEl, { 'stroke-opacity': '0' });
        continue;
      }
      const p0 = trailPoints[trailIdx];
      const p1 = trailPoints[trailIdx + 1];
      const progressFromHead = trailIdx / Math.max(1, usableSegs - 1);
      const inv = 1 - progressFromHead;

      const strokeW = lerp(tailWidth, headWidth, Math.pow(inv, 0.85));
      const opacity = lerp(0.04, 0.94, Math.pow(inv, 1.35));
      const color = progressFromHead < 0.28
        ? lerpColor(palette.headCore, palette.accentHot, progressFromHead / 0.28)
        : lerpColor(palette.accent, palette.accentDeep, (progressFromHead - 0.28) / 0.72);

      setAttrs(lineEl, {
        x1: p0.x.toFixed(2),
        y1: p0.y.toFixed(2),
        x2: p1.x.toFixed(2),
        y2: p1.y.toFixed(2),
        stroke: color,
        'stroke-width': strokeW.toFixed(2),
        'stroke-opacity': opacity.toFixed(3),
      });
    }

    // 2. 更新彗星最前端的发光球核
    const headPt = trailPoints[0];
    renderGlowDot(
      comet.head,
      headPt.x,
      headPt.y,
      headRadius,
      palette.headCore,
      palette.accent,
      palette.glowAlpha * 1.15,
      1
    );
  }

  globalScope.EndlessUtils = Object.freeze({
    SVG_NS,
    GEOM,
    THEMES,
    getTheme,
    setTheme,
    getPalette,
    nextUid,
    createEl,
    setAttrs,
    createRootSvg,
    clamp,
    lerp,
    mod,
    smoothstep,
    easeInOutSine,
    easeInOutCubic,
    easeOutCubic,
    easeInCubic,
    lerpColor,
    describeArc,
    pointsToPath,
    project3D,
    sampleMorphPolygon,
    createGlowDot,
    renderGlowDot,
    createComet,
    renderComet,
  });
}(window));
