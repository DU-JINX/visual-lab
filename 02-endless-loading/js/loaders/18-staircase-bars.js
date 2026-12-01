/**
 * Loader 18 (R3C6) — STAIRCASE BARS（底对齐阶梯波）
 * 6 根底部基线对齐的圆头柱体随行波依次升降，在左高阶梯、拱桥与右高阶梯间流转。
 */
(function registerLoader18(globalScope) {
  'use strict';

  /**
   * 创建 18 STAIRCASE BARS 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const count = 6;
    const spacing = 6.6;
    const startX = 60 - ((count - 1) * spacing) / 2;
    const baseY = 78;
    const cycle = 2.4;

    // 1. 初始化 6 根底端固定的竖向圆头柱
    const svg = U.createRootSvg(container, '18 STAIRCASE BARS');
    const bars = [];
    for (let i = 0; i < count; i += 1) {
      const x = startX + i * spacing;
      bars.push(U.createEl('line', {
        x1: x.toFixed(2),
        y1: baseY,
        x2: x.toFixed(2),
        'stroke-width': 2.75,
        'stroke-linecap': 'round',
      }, svg));
    }

    /**
     * 渲染单帧阶梯柱高度与珊瑚波面着色。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;
      const globalWarm = Math.pow(0.5 + 0.5 * Math.sin(w * 0.5 + 0.4), 2.0);

      // 2. 计算每根柱体的行波高度与色彩插值
      for (let i = 0; i < count; i += 1) {
        const wave = 0.5 + 0.5 * Math.cos(w + i * 0.56);
        const height = U.lerp(2.2, 34.0, U.easeInOutCubic(wave));
        const barWarm = U.clamp(globalWarm * 0.75 + (1 - wave) * 0.3, 0, 1);

        U.setAttrs(bars[i], {
          y2: (baseY - height).toFixed(2),
          stroke: U.lerpColor(P.ink, P.accent, barWarm * 0.85),
          'stroke-opacity': U.lerp(0.62, 1.0, wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'staircase-bars',
    index: '18',
    row: 3,
    col: 6,
    label: 'STAIRCASE BARS',
    titleZh: '底对齐阶梯波',
    category: 'waves',
    summary: '六根立足同一水平基线的圆头柱随相位差起伏，顺畅演绎斜坡阶梯、波谷与拱形韵律。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
