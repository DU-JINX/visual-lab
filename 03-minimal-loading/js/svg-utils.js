/**
 * 02 Minimal Loading — 公共 SVG 绘制、三维投影、样条插值与缓动数学工具库。
 * 配色严格采样自 Ramin Nasibov《minimal loading》原片：
 * 画布暖灰白 #EBEBE9 / 碳黑主墨 #141411 / 中灰次墨 #85857F / 浅银轨道 #CFCFCB。
 */
(function initMinimalSvgUtils(globalScope) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * 统一视觉与几何设计令牌（标准 120×120 坐标系）。
   */
  const TOKENS = Object.freeze({
    viewBoxSize: 120,
    centerX: 60,
    centerY: 58,
    canvasBg: '#EBEBE9',
    cardBg: '#F6F6F3',
    ink: '#141411',
    inkSoft: '#5A5A54',
    inkMuted: '#85857F',
    inkBack: '#A6A6A0',
    track: '#CFCFCB',
    trackFaint: '#DCDCD7',
    strokeWidth: 2.3,
    trackWidth: 1.5,
    dotRadius: 3.2,
  });

  let uniqueIdCounter = 0;

  /**
   * 生成页面内唯一的 SVG 元素 ID（用于 mask / clipPath / gradient 防冲突）。
   *
   * @param {string} prefix - ID 前缀
   * @returns {string} 唯一字符串 ID
   */
  function nextUid(prefix) {
    uniqueIdCounter += 1;
    return `ml-${prefix}-${uniqueIdCounter}`;
  }

  /**
   * 创建指定标签名与属性的 SVG DOM 元素。
   *
   * @param {string} tag - SVG 标签名（如 'svg'、'path'、'circle'）
   * @param {Record<string, string|number>} [attrs={}] - 属性键值对
   * @param {SVGElement} [parent=null] - 可选父节点，传入时自动挂载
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
   * 批量更新 SVG 元素属性。
   *
   * @param {SVGElement} el - 目标 SVG 元素
   * @param {Record<string, string|number>} attrs - 属性键值对
   * @returns {SVGElement} 返回自身便于链式调用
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
   * 初始化标准 120×120 坐标系 SVG 画布并挂载到容器。
   *
   * @param {HTMLElement} container - 挂载容器
   * @param {string} label - 无障碍 aria-label 文案
   * @returns {SVGSVGElement} 创建好的根 SVG 元素
   */
  function createRootSvg(container, label) {
    const svg = createEl('svg', {
      viewBox: `0 0 ${TOKENS.viewBoxSize} ${TOKENS.viewBoxSize}`,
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
   * 将数值限制在闭区间 [min, max] 内。
   *
   * @param {number} value - 输入值
   * @param {number} min - 下界
   * @param {number} max - 上界
   * @returns {number} 裁剪后的值
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * 线性插值。
   *
   * @param {number} a - 起点值
   * @param {number} b - 终点值
   * @param {number} t - 插值进度 [0, 1]
   * @returns {number} 插值结果
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * 规范化正模运算，确保结果始终落在 [0, period) 区间。
   *
   * @param {number} value - 输入值
   * @param {number} period - 周期
   * @returns {number} 非负余数
   */
  function mod(value, period) {
    return ((value % period) + period) % period;
  }

  /**
   * 三次平滑阶梯缓动（Smoothstep）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动值
   */
  function smoothstep(t) {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }

  /**
   * 三次进出缓动（EaseInOutCubic）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动值
   */
  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  /**
   * 五次进出缓动（EaseInOutQuint），用于舞台分步横滑与精密停顿。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动值
   */
  function easeInOutQuint(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
  }

  /**
   * 三次减速缓动（EaseOutCubic）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动值
   */
  function easeOutCubic(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  /**
   * 正弦进出缓动（EaseInOutSine）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动值
   */
  function easeInOutSine(t) {
    const x = clamp(t, 0, 1);
    return -(Math.cos(Math.PI * x) - 1) / 2;
  }

  /**
   * 带轻微回弹的缓动（EaseOutBack）。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @param {number} [overshoot=1.45] - 回弹系数
   * @returns {number} 缓动值
   */
  function easeOutBack(t, overshoot = 1.45) {
    const x = clamp(t, 0, 1);
    const c3 = overshoot + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
  }

  /**
   * 生成极坐标圆弧的 SVG Path 指令字符串（支持大于 180° 弧度与任意起止角）。
   *
   * @param {number} cx - 圆心 X
   * @param {number} cy - 圆心 Y
   * @param {number} radius - 半径
   * @param {number} startRad - 起始角（弧度）
   * @param {number} endRad - 结束角（弧度）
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
   * 将点数组转换为 SVG 折线路径 `M x0 y0 L x1 y1 ...`。
   *
   * @param {Array<{x: number, y: number}>} points - 顶点数组
   * @param {boolean} [closed=false] - 是否闭合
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
   * 将闭合极坐标/平面采样点通过 Catmull-Rom 转三次贝塞尔曲线闭合路径（用于有机液态变形体）。
   *
   * @param {Array<{x: number, y: number}>} points - 闭合采样点列表（至少 3 个点）
   * @param {number} [tension=1] - 张力系数
   * @returns {string} 光滑闭合 SVG path `d` 字符串
   */
  function closedSplinePath(points, tension = 1) {
    const n = points.length;
    if (n < 3) {
      return pointsToPath(points, true);
    }
    let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    const factor = tension / 6;
    for (let i = 0; i < n; i += 1) {
      const p0 = points[(i - 1 + n) % n];
      const p1 = points[i];
      const p2 = points[(i + 1) % n];
      const p3 = points[(i + 2) % n];
      const cp1x = p1.x + (p2.x - p0.x) * factor;
      const cp1y = p1.y + (p2.y - p0.y) * factor;
      const cp2x = p2.x - (p3.x - p1.x) * factor;
      const cp2y = p2.y - (p3.y - p1.y) * factor;
      d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }
    return `${d} Z`;
  }

  /**
   * 在两种十六进制颜色之间进行线性 RGB 插值（用于三维景深明暗及尾迹羽化）。
   *
   * @param {string} hexA - 颜色 A（#RRGGBB）
   * @param {string} hexB - 颜色 B（#RRGGBB）
   * @param {number} t - 插值权重 [0, 1]
   * @returns {string} 插值后的 rgb() 颜色字符串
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

  globalScope.MinimalSvgUtils = Object.freeze({
    SVG_NS,
    TOKENS,
    nextUid,
    createEl,
    setAttrs,
    createRootSvg,
    clamp,
    lerp,
    mod,
    smoothstep,
    easeInOutCubic,
    easeInOutQuint,
    easeOutCubic,
    easeInOutSine,
    easeOutBack,
    describeArc,
    pointsToPath,
    closedSplinePath,
    lerpColor,
  });
}(window));
