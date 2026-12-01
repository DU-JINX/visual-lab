/**
 * Loader 35 (R6C5) — HUD COUNTER（双轨逆旋星环）
 * 外层不对称双断弧与内层长圆弧交错旋转，双微粒在内腔沿偏心轨道穿梭。
 */
(function registerLoader35(globalScope) {
  'use strict';

  /**
   * 创建 35 HUD COUNTER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.8;

    // 1. 初始化底圈、三段断弧与两颗内部粒子
    const svg = U.createRootSvg(container, '35 HUD COUNTER');
    const ghostCircle = U.createEl('circle', {
      cx: 60,
      cy: 60,
      r: 21,
      'stroke-width': 1.0,
    }, svg);
    const outerArcA = U.createEl('path', { 'stroke-width': 1.75, 'stroke-linecap': 'round' }, svg);
    const outerArcB = U.createEl('path', { 'stroke-width': 1.5, 'stroke-linecap': 'round' }, svg);
    const innerArc = U.createEl('path', { 'stroke-width': 1.65, 'stroke-linecap': 'round' }, svg);
    const dotCoral = U.createGlowDot(svg, 2.15);
    const dotIvory = U.createEl('circle', { r: 1.6 }, svg);

    /**
     * 渲染单帧双轨断弧与内环粒子。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = -(elapsed / cycle) * Math.PI * 2 + 1.9;
      const warm = Math.pow(0.5 + 0.5 * Math.cos(w), 2.0);

      // 2. 更新外环与内环断弧起止角
      const a1 = w + 0.3 * Math.cos(w);
      const span1 = 1.45 + 0.4 * Math.cos(w * 2);
      const a2 = -w * 1.3 + 2.4;

      U.setAttrs(ghostCircle, { stroke: P.track, 'stroke-opacity': '0.52' });
      U.setAttrs(outerArcA, {
        d: U.describeArc(60, 60, 21, a1, a1 + span1),
        stroke: U.lerpColor(P.ink, P.accent, warm * 0.85),
      });
      U.setAttrs(outerArcB, {
        d: U.describeArc(60, 60, 21, a1 + 2.9, a1 + 3.65),
        stroke: P.inkSoft,
        'stroke-opacity': '0.78',
      });
      U.setAttrs(innerArc, {
        d: U.describeArc(60, 60, 14.2, a2, a2 + 1.6),
        stroke: U.lerpColor(P.ink, P.accentHot, (1 - warm) * 0.65),
      });

      // 3. 更新内腔双粒子轨迹
      const d1Ang = -w * 1.25 + 1.5;
      U.renderGlowDot(
        dotCoral,
        60 + 8.0 * Math.cos(d1Ang),
        60 + 8.0 * Math.sin(d1Ang),
        2.1,
        P.accentHot,
        P.accent,
        P.glowAlpha,
        1
      );
      U.setAttrs(dotIvory, {
        cx: (60 + 4.8 * Math.cos(w * 1.7 + 0.5)).toFixed(2),
        cy: (60 + 4.8 * Math.sin(w * 1.7 + 0.5)).toFixed(2),
        fill: P.ink,
        'fill-opacity': '0.9',
      });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'hud-counter',
    index: '35',
    row: 6,
    col: 5,
    label: 'HUD COUNTER',
    titleZh: '双轨逆旋星环',
    category: 'cosmos',
    summary: '反向变速嵌套的机械断弧配合双星偏心巡游，展现紧凑而富有呼吸感的精密加载态。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
