/**
 * Loader 12 — COMPRESSING（螺旋向心压缩）
 * 阿基米德浅灰螺旋轨道上，黑色压缩弧段跟随橘点自外圈向心盘旋聚拢至中心眼，停顿蓄力后沿螺线轻快释放。
 */
(function registerCompressingLoader(globalScope) {
  'use strict';

  /**
   * 创建 12 COMPRESSING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const maxR = 23.8;
    const turns = 2.65;
    const totalSamples = 180;
    const cycle = 2.95;

    // 1. 预采样 2.65 圈阿基米德螺线（s=0 位于 12 点外端，s=1 收敛于中心）并构建等弧长表
    const spiralPts = [];
    const cumLen = [0];
    for (let i = 0; i <= totalSamples; i += 1) {
      const s = i / totalSamples;
      const theta = -Math.PI / 2 + s * turns * Math.PI * 2;
      const rad = (1 - s) * maxR;
      const pt = {
        x: cx + rad * Math.cos(theta),
        y: cy + rad * Math.sin(theta),
      };
      spiralPts.push(pt);
      if (i > 0) {
        cumLen.push(cumLen[i - 1] + Math.hypot(pt.x - spiralPts[i - 1].x, pt.y - spiralPts[i - 1].y));
      }
    }
    const totalArcLen = cumLen[totalSamples];

    /**
     * 按归一化弧长进度 p ∈ [0, 1] 获取螺线上的精确坐标。
     *
     * @param {number} p - 归一化弧长（0 为最外端，1 为中心点）
     * @returns {{x: number, y: number}} 坐标点
     */
    function pointAtProgress(p) {
      const target = U.clamp(p, 0, 1) * totalArcLen;
      let lo = 0;
      let hi = totalSamples;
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
        x: U.lerp(spiralPts[lo].x, spiralPts[hi].x, t),
        y: U.lerp(spiralPts[lo].y, spiralPts[hi].y, t),
      };
    }

    // 2. 构建浅灰完整螺线底轨、动态向心黑色弧段与朱橘焦点
    const svg = U.createRootSvg(container, '12 COMPRESSING Loader');
    U.createEl('path', {
      d: U.pointsToPath(spiralPts, false),
      stroke: TOKENS.track,
      'stroke-width': TOKENS.trackWidth,
      'stroke-linecap': 'round',
    }, svg);

    const activePath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const dot = U.createAccentDot(svg);

    /**
     * 根据累计时间渲染向心压缩与向外释放帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const u = U.mod(elapsed / cycle, 1);

      let headP = 0;
      let tailP = 0;
      let dotScale = 1;
      let arcOpacity = 1;

      // 3. 分阶段：0.00~0.58 向心盘旋压缩 → 0.58~0.72 中心凝缩停顿 → 0.72~0.96 快速沿轨外旋释放
      if (u < 0.58) {
        const p = u / 0.58;
        headP = U.easeInOutCubic(p);
        tailP = U.clamp(headP - 0.24 * Math.sin(p * Math.PI), 0, headP);
      } else if (u < 0.72) {
        headP = 1;
        tailP = 1;
        const holdP = (u - 0.58) / 0.14;
        dotScale = 1 + 0.14 * Math.sin(holdP * Math.PI);
        arcOpacity = 0;
      } else if (u < 0.96) {
        const outP = (u - 0.72) / 0.24;
        headP = 1 - U.easeOutCubic(outP);
        // 释放回弹阶段黑弧极短柔和，突出橘点沿浅灰螺线迅捷舒展
        tailP = U.clamp(headP + 0.08 * Math.sin(outP * Math.PI), headP, 1);
        arcOpacity = 0.28 * Math.sin(outP * Math.PI);
      } else {
        headP = 0;
        tailP = 0;
        arcOpacity = 0;
      }

      // 4. 构造 [min(tailP, headP), max(tailP, headP)] 区间的精细子路径
      const pStart = Math.min(tailP, headP);
      const pEnd = Math.max(tailP, headP);
      if (pEnd - pStart > 0.003 && arcOpacity > 0.01) {
        const subPts = [];
        const subSteps = 32;
        for (let i = 0; i <= subSteps; i += 1) {
          subPts.push(pointAtProgress(U.lerp(pStart, pEnd, i / subSteps)));
        }
        activePath.setAttribute('d', U.pointsToPath(subPts, false));
        activePath.setAttribute('stroke-opacity', arcOpacity.toFixed(3));
      } else {
        activePath.setAttribute('d', '');
      }

      const headPt = pointAtProgress(headP);
      U.setAttrs(dot, {
        cx: headPt.x.toFixed(2),
        cy: headPt.y.toFixed(2),
        r: (TOKENS.dotRadius * dotScale).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'compressing',
    index: '12',
    label: 'COMPRESSING',
    titleZh: '螺旋压缩',
    summary: '黑色压缩弧随朱橘圆点沿 2.65 圈阿基米德螺线向中心眼聚拢凝缩，短暂停顿后沿轨道轻快舒展复位。',
    cycleSeconds: 2.95,
    create,
  });
}(window));
