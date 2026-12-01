/**
 * Loader 13 — PAIRING（同心波纹配对）
 * 中心固定朱橘圆点轻微呼吸脉动，三道同心圆环由内向外持续扩散，经过中半径时色泽最深随后渐隐消散。
 */
(function registerPairingLoader(globalScope) {
  'use strict';

  /**
   * 创建 13 PAIRING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const ringCount = 3;
    const cycle = 2.4;
    const minR = 7.5;
    const maxR = 28.5;

    // 1. 初始化 3 道同心扩散圆环与中心锚定朱橘点
    const svg = U.createRootSvg(container, '13 PAIRING Loader');
    const rings = [];
    for (let i = 0; i < ringCount; i += 1) {
      rings.push(U.createEl('circle', {
        cx,
        cy,
        r: minR,
        stroke: TOKENS.ink,
        'stroke-width': 2.1,
      }, svg));
    }

    const dot = U.createAccentDot(svg, 4.1);

    /**
     * 根据累计时间渲染同心波纹扩散与中心点呼吸脉动。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 三道圆环等相位错开扩散，透明度呈不对称钟形曲线（中段深黑、外缘柔灰淡出）
      for (let i = 0; i < ringCount; i += 1) {
        const p = U.mod(elapsed / cycle + i / ringCount, 1);
        const radius = U.lerp(minR, maxR, Math.pow(p, 0.88));

        let opacity;
        if (p < 0.25) {
          opacity = U.easeOutQuad(p / 0.25) * 0.92;
        } else {
          opacity = (1 - U.easeInOutSine((p - 0.25) / 0.75)) * 0.92;
        }

        const strokeW = U.lerp(2.3, 1.5, p);
        U.setAttrs(rings[i], {
          r: radius.toFixed(2),
          'stroke-opacity': opacity.toFixed(3),
          'stroke-width': strokeW.toFixed(2),
        });
      }

      // 3. 中心朱橘发射源伴随波纹节奏轻幅脉动
      const pulse = 0.5 + 0.5 * Math.sin((elapsed / cycle) * Math.PI * 2 * ringCount);
      U.setAttrs(dot, {
        r: U.lerp(3.85, 4.35, pulse).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'pairing',
    index: '13',
    label: 'PAIRING',
    titleZh: '同心波纹配对',
    summary: '中心朱橘源点轻幅脉动，三层同心信号波纹等相位错开向外扩散，在深碳黑与浅灰间柔和过渡。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
