/**
 * Loader 51 (R9C3) — SONAR ECHO（错相声呐回波）
 * 与第 10 格保持半周期错相的同心声呐圆环，中心微光波源源源不断向四周推送三道珊瑚细环。
 */
(function registerLoader51(globalScope) {
  'use strict';

  /**
   * 创建 51 SONAR ECHO 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const ringCount = 3;
    const maxR = 25.5;
    const cycle = 2.4;

    // 1. 初始化三道扩散圆环与中心微核
    const svg = U.createRootSvg(container, '51 SONAR ECHO');
    const rings = [];
    for (let i = 0; i < ringCount; i += 1) {
      rings.push(U.createEl('circle', { cx: 60, cy: 60 }, svg));
    }
    const coreDot = U.createGlowDot(svg, 2.75);

    /**
     * 渲染单帧错相声呐回波扩张。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const base = elapsed / cycle + 0.5;

      // 2. 三圈同心细环向外扩散并带珊瑚暖光渐变
      for (let i = 0; i < ringCount; i += 1) {
        const p = U.mod(base + i / ringCount, 1);
        const eased = U.easeOutCubic(p);
        const r = U.lerp(4.2, maxR, eased);
        const alpha = Math.sin(p * Math.PI) * (1 - p * 0.32);
        const warmMix = Math.sin(p * Math.PI) * 0.76;

        U.setAttrs(rings[i], {
          r: r.toFixed(2),
          stroke: U.lerpColor(P.ink, P.accent, warmMix),
          'stroke-width': U.lerp(1.8, 0.95, p).toFixed(2),
          'stroke-opacity': U.clamp(alpha * 0.9, 0.04, 0.92).toFixed(3),
        });
      }

      // 3. 更新中心波源亮核
      const pulse = 0.5 + 0.5 * Math.sin(base * Math.PI * 2 * ringCount);
      U.renderGlowDot(
        coreDot,
        60,
        60,
        U.lerp(2.2, 3.0, pulse),
        U.lerpColor(P.ink, P.accentHot, 0.7),
        P.accent,
        P.glowAlpha * (0.85 + 0.4 * pulse),
        1
      );
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'sonar-echo',
    index: '51',
    row: 9,
    col: 3,
    label: 'SONAR ECHO',
    titleZh: '错相声呐回波',
    category: 'mandala',
    summary: '位于末行中轴的同心涟漪波源，以半周期相位差回应第 10 格声呐脉冲，收束纵向视觉节奏。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
