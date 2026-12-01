/**
 * Loader 30 (R5C6) — BEAD DIAMOND（珠链菱圆环）
 * 16 颗微珠组成的闭合环在圆角菱形、正圆与竖椭圆间柔和形变，珊瑚亮珠逆时针追逐流转。
 */
(function registerLoader30(globalScope) {
  'use strict';

  /**
   * 创建 30 BEAD DIAMOND 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const count = 16;
    const cycle = 3.1;

    // 1. 初始化 16 颗圆珠
    const svg = U.createRootSvg(container, '30 BEAD DIAMOND');
    const dots = [];
    for (let i = 0; i < count; i += 1) {
      dots.push(U.createEl('circle', { r: 2.0 }, svg));
    }

    /**
     * 渲染单帧菱圆谐波形变与珊瑚流光。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 1.9;
      const rot = -elapsed * 0.48;

      // 2. 四阶菱形谐波与二阶椭圆谐波叠加
      const diamondAmp = 2.8 * Math.cos(w);
      const capsuleAmp = 1.9 * Math.sin(w * 0.5);

      for (let i = 0; i < count; i += 1) {
        const baseA = (i / count) * Math.PI * 2;
        const a = baseA + rot;
        const r = 19.5 + diamondAmp * Math.cos(4 * a) + capsuleAmp * Math.cos(2 * a + 1.2);
        const wave = 0.5 + 0.5 * Math.cos(baseA + w * 1.5);
        const sharp = Math.pow(wave, 2.1);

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
    id: 'bead-diamond',
    index: '30',
    row: 5,
    col: 6,
    label: 'BEAD DIAMOND',
    titleZh: '珠链菱圆环',
    category: 'mandala',
    summary: '十六颗圆珠在圆角菱形与圆环之间平滑收放，珊瑚色放大波沿环逆向巡航。',
    cycleSeconds: 3.1,
    create,
  });
}(window));
