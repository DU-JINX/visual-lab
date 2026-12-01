/**
 * Loader 45 (R8C3) — BEAD OVAL（珠链椭圆波环）
 * 16 颗微珠组成的闭合环在横椭圆、圆角方框与正圆间做三阶谐波舒张，珊瑚珠浪顺畅环行。
 */
(function registerLoader45(globalScope) {
  'use strict';

  /**
   * 创建 45 BEAD OVAL 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const count = 16;
    const cycle = 3.0;

    // 1. 预创建 16 颗圆珠
    const svg = U.createRootSvg(container, '45 BEAD OVAL');
    const dots = [];
    for (let i = 0; i < count; i += 1) {
      dots.push(U.createEl('circle', { r: 2.0 }, svg));
    }

    /**
     * 渲染单帧珠链椭圆谐波形变。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 3.7;
      const rot = elapsed * 0.52;

      // 2. 叠加二阶椭圆谐波与四阶圆角矩形谐波
      const ovalAmp = 2.7 * Math.sin(w);
      const sqAmp = 2.1 * Math.cos(w * 0.5);

      for (let i = 0; i < count; i += 1) {
        const baseA = (i / count) * Math.PI * 2;
        const a = baseA + rot;
        const r = 19.5 + ovalAmp * Math.cos(2 * a) + sqAmp * Math.cos(4 * baseA);
        const wave = 0.5 + 0.5 * Math.cos(baseA - w * 1.5);
        const sharp = Math.pow(wave, 2.15);

        U.setAttrs(dots[i], {
          cx: (60 + r * Math.cos(a)).toFixed(2),
          cy: (60 + r * Math.sin(a)).toFixed(2),
          r: U.lerp(1.4, 2.65, sharp).toFixed(2),
          fill: U.lerpColor(P.ink, P.accentHot, sharp * 0.92),
          'fill-opacity': U.lerp(0.46, 1.0, wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'bead-oval',
    index: '45',
    row: 8,
    col: 3,
    label: 'BEAD OVAL',
    titleZh: '珠链椭圆波环',
    category: 'mandala',
    summary: '十六颗圆珠在横向胶囊椭圆与圆角方环间柔顺呼吸，珊瑚高光点沿环连绵流转。',
    cycleSeconds: 3.0,
    create,
  });
}(window));
