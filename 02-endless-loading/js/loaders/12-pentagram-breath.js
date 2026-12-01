/**
 * Loader 12 (R2C6) — PENTAGRAM BREATH（五芒星律动）
 * 经典五角星轮廓伴随轻柔摆转做内外径呼吸开合，描边在象牙白与珊瑚橙间温润交替。
 */
(function registerLoader12(globalScope) {
  'use strict';

  /**
   * 创建 12 PENTAGRAM BREATH 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const points = 5;
    const cycle = 2.5;

    // 1. 初始化五角星柔和光晕层与精细主线层
    const svg = U.createRootSvg(container, '12 PENTAGRAM BREATH');
    const starGlow = U.createEl('path', {
      'stroke-width': 4.6,
      'stroke-linejoin': 'round',
    }, svg);
    const starStroke = U.createEl('path', {
      'stroke-width': 1.75,
      'stroke-linejoin': 'round',
    }, svg);

    /**
     * 渲染单帧五角星呼吸形变与色温脉冲。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 计算内外星角半径与慢速旋转角度
      const breath = 0.5 - 0.5 * Math.cos((elapsed / cycle) * Math.PI * 2 + 1.2);
      const outerR = U.lerp(22.0, 24.8, breath);
      const innerR = U.lerp(8.8, 12.6, U.easeInOutSine(breath));
      const rot = -Math.PI / 2 + 0.24 * Math.sin((elapsed / cycle) * Math.PI * 2) + (elapsed / (cycle * 5)) * Math.PI * 2;

      const verts = [];
      for (let i = 0; i < points * 2; i += 1) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = rot + (i * Math.PI) / points;
        verts.push({
          x: 60 + r * Math.cos(a),
          y: 60 + r * Math.sin(a),
        });
      }
      const d = U.pointsToPath(verts, true);

      // 3. 应用象牙白→珊瑚橙色温过渡
      U.setAttrs(starGlow, {
        d,
        stroke: P.accent,
        'stroke-opacity': (breath * P.glowAlpha * 0.9).toFixed(3),
      });
      U.setAttrs(starStroke, {
        d,
        stroke: U.lerpColor(P.ink, P.accent, breath * 0.88),
      });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'pentagram-breath',
    index: '12',
    row: 2,
    col: 6,
    label: 'PENTAGRAM BREATH',
    titleZh: '五芒星律动',
    category: 'polyhedra',
    summary: '十顶点五芒星在微幅摇曳与旋转中舒张星谷，随呼吸峰值绽放柔和珊瑚色边光。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
