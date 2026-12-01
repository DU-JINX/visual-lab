/**
 * Loader 13 (R3C1) — BEAD SQUIRCLE（珠链谐波环）
 * 16 颗微珠组成的闭合环在圆环、超椭圆方环与斜椭圆间柔性呼吸，珊瑚橙波峰沿珠链顺时针流转。
 */
(function registerLoader13(globalScope) {
  'use strict';

  /**
   * 创建 13 BEAD SQUIRCLE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const count = 16;
    const cycle = 3.0;

    // 1. 预创建 16 颗圆珠元素
    const svg = U.createRootSvg(container, '13 BEAD SQUIRCLE');
    const dots = [];
    for (let i = 0; i < count; i += 1) {
      dots.push(U.createEl('circle', { r: 2.0 }, svg));
    }

    /**
     * 渲染单帧珠链径向谐波形变与色彩波传导。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;
      const rot = elapsed * 0.55;

      // 2. 利用四阶与二阶极角谐波实现圆 ↔ 圆角方框 ↔ 扁胶囊的连续形变
      const sqAmp = 2.6 * Math.sin(w);
      const ovalAmp = 2.1 * Math.cos(w * 0.5);

      for (let i = 0; i < count; i += 1) {
        const baseA = (i / count) * Math.PI * 2;
        const a = baseA + rot;
        const r = 19.5 + sqAmp * Math.cos(4 * baseA + 0.6) + ovalAmp * Math.cos(2 * a - w);
        const wave = 0.5 + 0.5 * Math.cos(baseA - w * 1.5);
        const sharpWave = Math.pow(wave, 2.2);

        U.setAttrs(dots[i], {
          cx: (60 + r * Math.cos(a)).toFixed(2),
          cy: (60 + r * Math.sin(a)).toFixed(2),
          r: U.lerp(1.45, 2.65, sharpWave).toFixed(2),
          fill: U.lerpColor(P.ink, P.accentHot, sharpWave * 0.92),
          'fill-opacity': U.lerp(0.48, 1.0, wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'bead-squircle',
    index: '13',
    row: 3,
    col: 1,
    label: 'BEAD SQUIRCLE',
    titleZh: '珠链谐波环',
    category: 'mandala',
    summary: '十六颗圆珠构成的闭合环路在超椭圆与圆环之间谐波起伏，珊瑚亮波沿珠串周而复始巡游。',
    cycleSeconds: 3.0,
    create,
  });
}(window));
