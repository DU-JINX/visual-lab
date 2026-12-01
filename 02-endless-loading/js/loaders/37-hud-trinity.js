/**
 * Loader 37 (R7C1) — HUD TRINITY（三弧星冕旋钮）
 * 三段错层呼吸圆弧围绕两颗内环发光微球差速旋转，对齐峰值时刻整圈圆弧泛起温暖珊瑚光。
 */
(function registerLoader37(globalScope) {
  'use strict';

  /**
   * 创建 37 HUD TRINITY 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 3.0;

    // 1. 初始化底轨、三段差速弧线与两颗内腔粒子
    const svg = U.createRootSvg(container, '37 HUD TRINITY');
    const ghostCircle = U.createEl('circle', {
      cx: 60,
      cy: 60,
      r: 21,
      'stroke-width': 1.0,
    }, svg);
    const arc1 = U.createEl('path', { 'stroke-width': 1.8, 'stroke-linecap': 'round' }, svg);
    const arc2 = U.createEl('path', { 'stroke-width': 1.55, 'stroke-linecap': 'round' }, svg);
    const arc3 = U.createEl('path', { 'stroke-width': 1.6, 'stroke-linecap': 'round' }, svg);
    const dotCoral = U.createGlowDot(svg, 2.2);
    const dotIvory = U.createEl('circle', { r: 1.55 }, svg);

    /**
     * 渲染单帧三弧差速旋转与色温脉冲。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 3.2;
      const warm = Math.pow(0.5 + 0.5 * Math.sin(w + 0.9), 1.8);

      // 2. 更新三段圆弧位置与弧长伸缩
      U.setAttrs(ghostCircle, { stroke: P.track, 'stroke-opacity': '0.5' });
      U.setAttrs(arc1, {
        d: U.describeArc(60, 60, 21, w, w + 1.55 + 0.35 * Math.sin(w)),
        stroke: U.lerpColor(P.ink, P.accent, warm * 0.92),
      });
      U.setAttrs(arc2, {
        d: U.describeArc(60, 60, 21, w + 2.55, w + 3.45),
        stroke: U.lerpColor(P.inkSoft, P.accentHot, warm * 0.75),
      });
      U.setAttrs(arc3, {
        d: U.describeArc(60, 60, 14.5, -w * 1.4, -w * 1.4 + 1.45),
        stroke: U.lerpColor(P.ink, P.accent, (1 - warm) * 0.7),
      });

      // 3. 更新内腔双粒子公转坐标
      const cAng = w * 1.3 - 0.8;
      U.renderGlowDot(
        dotCoral,
        60 + 8.4 * Math.cos(cAng),
        60 + 8.4 * Math.sin(cAng),
        2.15,
        P.accentHot,
        P.accent,
        P.glowAlpha,
        1
      );
      U.setAttrs(dotIvory, {
        cx: (60 + 4.6 * Math.cos(-w * 1.9)).toFixed(2),
        cy: (60 + 4.6 * Math.sin(-w * 1.9)).toFixed(2),
        fill: P.ink,
        'fill-opacity': '0.9',
      });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'hud-trinity',
    index: '37',
    row: 7,
    col: 1,
    label: 'HUD TRINITY',
    titleZh: '三弧星冕旋钮',
    category: 'cosmos',
    summary: '三段弧长动态呼吸的精密星冕圆弧围绕双核差速回旋，在相位重合处绽放珊瑚橙光泽。',
    cycleSeconds: 3.0,
    create,
  });
}(window));
