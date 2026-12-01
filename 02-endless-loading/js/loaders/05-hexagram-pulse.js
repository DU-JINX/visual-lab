/**
 * Loader 05 (R1C5) — HEXAGRAM PULSE（六芒呼吸星）
 * 六角星线框在慢速自转中规律缩放内凹半径（锋利星芒 ↔ 饱满六角），峰值时刻泛起珊瑚暖光。
 */
(function registerLoader05(globalScope) {
  'use strict';

  /**
   * 创建 05 HEXAGRAM PULSE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const points = 6;
    const cycle = 2.6;

    // 1. 初始化柔和外发光层与精细六角星主描边层
    const svg = U.createRootSvg(container, '05 HEXAGRAM PULSE');
    const starGlow = U.createEl('path', {
      'stroke-width': 4.8,
      'stroke-linejoin': 'round',
    }, svg);
    const starStroke = U.createEl('path', {
      'stroke-width': 1.75,
      'stroke-linejoin': 'round',
    }, svg);

    /**
     * 渲染单帧六角星呼吸几何与暖橙色温过渡。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 计算呼吸相位，调制内外半径比例与缓慢旋转角
      const breath = 0.5 - 0.5 * Math.cos((elapsed / cycle) * Math.PI * 2);
      const outerR = U.lerp(22.5, 24.5, breath);
      const innerR = U.lerp(9.6, 15.6, U.easeInOutSine(breath));
      const rot = (elapsed / (cycle * 3)) * Math.PI * 2 - Math.PI / 2;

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

      // 3. 在张开峰值增强珊瑚橙描边与微光晕
      const color = U.lerpColor(P.ink, P.accent, breath * 0.92);
      U.setAttrs(starGlow, {
        d,
        stroke: P.accent,
        'stroke-opacity': (breath * P.glowAlpha * 0.95).toFixed(3),
      });
      U.setAttrs(starStroke, { d, stroke: color });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'hexagram-pulse',
    index: '05',
    row: 1,
    col: 5,
    label: 'HEXAGRAM PULSE',
    titleZh: '六芒呼吸星',
    category: 'polyhedra',
    summary: '十二顶点六角星边旋转边开合内凹星谷，在锋利芒角与温润六角之间随珊瑚光晕律动。',
    cycleSeconds: 2.6,
    create,
  });
}(window));
