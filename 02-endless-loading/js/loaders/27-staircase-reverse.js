/**
 * Loader 27 (R5C3) — STAIRCASE REVERSE（逆向阶梯音柱）
 * 6 根底对齐圆头柱沿与第 18 格相反的行波方向攀升回落，构成矩阵中部的镜像阶梯韵律。
 */
(function registerLoader27(globalScope) {
  'use strict';

  /**
   * 创建 27 STAIRCASE REVERSE 动效实例。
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

    // 1. 初始化 6 根底对齐圆头柱
    const svg = U.createRootSvg(container, '27 STAIRCASE REVERSE');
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
     * 渲染单帧逆向阶梯行波。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 2.6;
      const globalWarm = Math.pow(0.5 + 0.5 * Math.cos(w * 0.5), 2.0);

      // 2. 反向空间相位调制每根竖条高度
      for (let i = 0; i < count; i += 1) {
        const wave = 0.5 + 0.5 * Math.cos(w - i * 0.56);
        const height = U.lerp(2.2, 34.0, U.easeInOutCubic(wave));
        const barWarm = U.clamp(globalWarm * 0.78 + (1 - wave) * 0.28, 0, 1);

        U.setAttrs(bars[i], {
          y2: (baseY - height).toFixed(2),
          stroke: U.lerpColor(P.ink, P.accent, barWarm * 0.88),
          'stroke-opacity': U.lerp(0.62, 1.0, wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'staircase-reverse',
    index: '27',
    row: 5,
    col: 3,
    label: 'STAIRCASE REVERSE',
    titleZh: '逆向阶梯音柱',
    category: 'waves',
    summary: '由左向右递进抬升的六柱阶梯波，与第 18 格形成上下斜向对偶的律动层次。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
