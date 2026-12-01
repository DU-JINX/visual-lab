/**
 * Loader 02 — PROCESSING（无穷循环）
 * 横向 ∞ 无穷轨道上，带渐隐黑色拖尾的彗星光点以恒定视觉弧速持续穿梭双环。
 */
(function registerProcessingLoader(globalScope) {
  'use strict';

  /**
   * 创建 02 PROCESSING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const rx = 25.5;
    const ry = 10.6;
    const cycle = 2.4;
    const sampleCount = 160;
    const tailSegments = 26;

    // 1. 预采样 ∞ 参数曲线并做等弧长重映射，保证视觉运动速度均匀无卡顿
    const rawPts = [];
    const cumLen = [0];
    for (let i = 0; i <= sampleCount; i += 1) {
      const u = (i / sampleCount) * Math.PI * 2;
      const pt = {
        x: cx + rx * Math.cos(u),
        y: cy + ry * Math.sin(2 * u),
      };
      rawPts.push(pt);
      if (i > 0) {
        const dx = pt.x - rawPts[i - 1].x;
        const dy = pt.y - rawPts[i - 1].y;
        cumLen.push(cumLen[i - 1] + Math.hypot(dx, dy));
      }
    }
    const totalLen = cumLen[sampleCount];

    /**
     * 按归一化弧长 s ∈ [0, 1) 查询曲线上对应的平滑坐标。
     *
     * @param {number} s - 归一化弧长进度
     * @returns {{x: number, y: number}} 曲线点坐标
     */
    function pointAtArc(s) {
      const target = U.mod(s, 1) * totalLen;
      let lo = 0;
      let hi = sampleCount;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (cumLen[mid] <= target) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const span = cumLen[hi] - cumLen[lo] || 1;
      const t = (target - cumLen[lo]) / span;
      return {
        x: U.lerp(rawPts[lo].x, rawPts[hi].x, t),
        y: U.lerp(rawPts[lo].y, rawPts[hi].y, t),
      };
    }

    // 2. 初始化 SVG 画布：完整灰色 ∞ 底轨 + 多段透明度渐变黑尾 + 前沿橘点
    const svg = U.createRootSvg(container, '02 PROCESSING Loader');
    U.createEl('path', {
      d: U.pointsToPath(rawPts.slice(0, sampleCount), true),
      stroke: TOKENS.track,
      'stroke-width': TOKENS.trackWidth,
      'stroke-linejoin': 'round',
    }, svg);

    const trailEls = [];
    for (let i = 0; i < tailSegments; i += 1) {
      const ratio = (i + 1) / tailSegments;
      const seg = U.createEl('line', {
        stroke: TOKENS.ink,
        'stroke-width': TOKENS.strokeWidth,
        'stroke-linecap': 'round',
        'stroke-opacity': Math.pow(ratio, 1.55).toFixed(3),
      }, svg);
      trailEls.push(seg);
    }

    const dot = U.createAccentDot(svg);

    /**
     * 根据累计时间渲染一帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 3. 计算头部归一化弧长位置并回溯绘制 26 段柔和渐隐黑尾
      const headS = U.mod(elapsed / cycle, 1);
      const tailSpan = 0.27;
      for (let i = 0; i < tailSegments; i += 1) {
        const s0 = headS - tailSpan * (1 - i / tailSegments);
        const s1 = headS - tailSpan * (1 - (i + 1) / tailSegments);
        const p0 = pointAtArc(s0);
        const p1 = pointAtArc(s1);
        U.setAttrs(trailEls[i], {
          x1: p0.x.toFixed(2),
          y1: p0.y.toFixed(2),
          x2: p1.x.toFixed(2),
          y2: p1.y.toFixed(2),
        });
      }

      const headPt = pointAtArc(headS);
      U.setAttrs(dot, {
        cx: headPt.x.toFixed(2),
        cy: headPt.y.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'processing',
    index: '02',
    label: 'PROCESSING',
    titleZh: '无穷运算',
    summary: '基于等弧长重采样的横向 ∞ 无穷双环轨道，黑色渐隐彗尾跟随朱橘圆点平滑匀速流转。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
