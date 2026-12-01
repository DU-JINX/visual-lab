/**
 * Loader 19 (R4C1) — INFINITY LOOP（横向莫比乌斯 ∞ 彗星）
 * 微光双叶无穷大（∞）导轨上，发光彗核沿伯努利双纽线丝滑穿梭，拖出饱满弧形珊瑚余晖。
 */
(function registerLoader19(globalScope) {
  'use strict';

  /**
   * 创建 19 INFINITY LOOP 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.6;
    const trailSteps = 16;

    // 1. 构建伯努利双纽线幽灵导轨与前景彗星
    const svg = U.createRootSvg(container, '19 INFINITY LOOP');
    const guide = U.createEl('path', { 'stroke-width': 1.1 }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 按参数角求伯努利双纽线上的二维点。
     *
     * @param {number} a - 参数角（弧度）
     * @returns {{x: number, y: number}} 轨迹点
     */
    function lemniscateAt(a) {
      const denom = 1 + Math.sin(a) * Math.sin(a);
      return {
        x: 60 + (23.5 * Math.cos(a)) / denom,
        y: 60 + (21.5 * Math.sin(a) * Math.cos(a)) / denom,
      };
    }

    const guidePts = [];
    for (let i = 0; i < 64; i += 1) {
      guidePts.push(lemniscateAt((i / 64) * Math.PI * 2));
    }
    const guideD = U.pointsToPath(guidePts, true);

    /**
     * 渲染单帧横向 ∞ 轨迹彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const baseA = (elapsed / cycle) * Math.PI * 2 + 2.1;

      // 2. 采样双纽线历史尾迹
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(lemniscateAt(baseA - i * 0.058));
      }

      // 3. 更新幽灵导轨与彗星渐变光尾
      U.setAttrs(guide, { d: guideD, stroke: P.track, 'stroke-opacity': '0.58' });
      U.renderComet(comet, pts, P, { headRadius: 2.85, headWidth: 3.8, tailWidth: 0.45 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'infinity-loop',
    index: '19',
    row: 4,
    col: 1,
    label: 'INFINITY LOOP',
    titleZh: '横向无穷双纽线',
    category: 'cosmos',
    summary: '彗星沿经典伯努利双纽线（∞）中心交叉穿梭，左右双环交替点亮温暖珊瑚拖尾。',
    cycleSeconds: 2.6,
    create,
  });
}(window));
