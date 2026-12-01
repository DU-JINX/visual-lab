/**
 * Loader 20 (R4C2) — HUD ORBITAL（断弧星盘旋钮）
 * 内外两层非对称缺口圆弧反向变速旋转，内部环绕两颗微粒（象牙白 + 珊瑚橙），周期泛起暖光。
 */
(function registerLoader20(globalScope) {
  'use strict';

  /**
   * 创建 20 HUD ORBITAL 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.9;

    // 1. 初始化幽灵底圈、内外三段动态圆弧与两颗内部环绕粒子
    const svg = U.createRootSvg(container, '20 HUD ORBITAL');
    const ghostCircle = U.createEl('circle', {
      cx: 60,
      cy: 60,
      r: 21,
      'stroke-width': 1.0,
    }, svg);
    const outerArcA = U.createEl('path', { 'stroke-width': 1.75, 'stroke-linecap': 'round' }, svg);
    const outerArcB = U.createEl('path', { 'stroke-width': 1.5, 'stroke-linecap': 'round' }, svg);
    const innerArc = U.createEl('path', { 'stroke-width': 1.65, 'stroke-linecap': 'round' }, svg);
    const dotCoral = U.createGlowDot(svg, 2.2);
    const dotIvory = U.createEl('circle', { r: 1.65 }, svg);

    /**
     * 渲染单帧反向断弧与内环双星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;
      const warm = Math.pow(0.5 + 0.5 * Math.sin(w - 0.5), 2.0);

      // 2. 计算外层双缺口圆弧与内层反向 C 形弧角度
      const a1 = w + 0.35 * Math.sin(w);
      const span1 = 1.35 + 0.45 * Math.sin(w * 2);
      const a2 = -w * 1.35 + 1.1;

      U.setAttrs(ghostCircle, { stroke: P.track, 'stroke-opacity': '0.52' });
      U.setAttrs(outerArcA, {
        d: U.describeArc(60, 60, 21, a1, a1 + span1),
        stroke: U.lerpColor(P.ink, P.accent, warm * 0.85),
      });
      U.setAttrs(outerArcB, {
        d: U.describeArc(60, 60, 21, a1 + Math.PI, a1 + Math.PI + 0.72),
        stroke: P.inkSoft,
        'stroke-opacity': '0.78',
      });
      U.setAttrs(innerArc, {
        d: U.describeArc(60, 60, 14.2, a2, a2 + 1.55),
        stroke: U.lerpColor(P.ink, P.accentHot, (1 - warm) * 0.65),
      });

      // 3. 更新内部偏心环绕的两颗微粒
      const d1Ang = -w * 1.2 + 0.4;
      U.renderGlowDot(
        dotCoral,
        60 + 8.2 * Math.cos(d1Ang),
        60 + 8.2 * Math.sin(d1Ang),
        2.15,
        P.accentHot,
        P.accent,
        P.glowAlpha,
        1
      );
      U.setAttrs(dotIvory, {
        cx: (60 + 5.2 * Math.cos(w * 1.8 + 2.4)).toFixed(2),
        cy: (60 + 5.2 * Math.sin(w * 1.8 + 2.4)).toFixed(2),
        fill: P.ink,
        'fill-opacity': '0.9',
      });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'hud-orbital',
    index: '20',
    row: 4,
    col: 2,
    label: 'HUD ORBITAL',
    titleZh: '断弧星盘旋钮',
    category: 'cosmos',
    summary: '精密仪器般的双层缺口圆弧反向差速旋转，内腔双微粒绕核游弋并周期泛起珊瑚弧光。',
    cycleSeconds: 2.9,
    create,
  });
}(window));
