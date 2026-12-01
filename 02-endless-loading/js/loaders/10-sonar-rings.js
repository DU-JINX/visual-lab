/**
 * Loader 10 (R2C4) — SONAR RINGS（同心声呐涟漪）
 * 中心珊瑚发光核源源不断向外扩散三层极细同心圆波，随半径增大柔和淡出。
 */
(function registerLoader10(globalScope) {
  'use strict';

  /**
   * 创建 10 SONAR RINGS 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const ringCount = 3;
    const maxR = 25.5;
    const cycle = 2.4;

    // 1. 初始化外围静态基准幽灵圈、三道动态扩散圈与中心发光核
    const svg = U.createRootSvg(container, '10 SONAR RINGS');
    const rings = [];
    for (let i = 0; i < ringCount; i += 1) {
      rings.push(U.createEl('circle', { cx: 60, cy: 60 }, svg));
    }
    const coreDot = U.createGlowDot(svg, 3.1);

    /**
     * 渲染单帧声呐圆环向外扩张与色温衰减。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const base = elapsed / cycle;

      // 2. 三层同心圆等差相位向外扩张，中段泛起珊瑚暖调并在边缘渐隐
      for (let i = 0; i < ringCount; i += 1) {
        const p = U.mod(base + i / ringCount, 1);
        const eased = U.easeOutCubic(p);
        const r = U.lerp(4.2, maxR, eased);
        const alpha = Math.sin(p * Math.PI) * (1 - p * 0.35);
        const warmMix = Math.sin(p * Math.PI) * 0.72;

        U.setAttrs(rings[i], {
          r: r.toFixed(2),
          stroke: U.lerpColor(P.ink, P.accent, warmMix),
          'stroke-width': U.lerp(1.85, 0.95, p).toFixed(2),
          'stroke-opacity': U.clamp(alpha * 0.9, 0.04, 0.92).toFixed(3),
        });
      }

      // 3. 中心波源随发射节奏轻微呼吸
      const pulse = 0.5 + 0.5 * Math.sin(base * Math.PI * 2 * ringCount);
      U.renderGlowDot(
        coreDot,
        60,
        60,
        U.lerp(2.7, 3.55, pulse),
        P.accentHot,
        P.accent,
        P.glowAlpha * (0.9 + 0.45 * pulse),
        1
      );
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'sonar-rings',
    index: '10',
    row: 2,
    col: 4,
    label: 'SONAR RINGS',
    titleZh: '同心声呐涟漪',
    category: 'mandala',
    summary: '中心珊瑚脉冲核持续激发三圈极细同心涟漪，由内向外泛起暖橙光泽并平滑消融。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
