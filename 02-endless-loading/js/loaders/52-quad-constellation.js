/**
 * Loader 52 (R9C4) — QUAD CONSTELLATION（四星折叠星宿）
 * 4 颗大小错落的发光节点由 4 条纤细边线首尾相连，在三维空间中持续扭转、折叠与舒展。
 */
(function registerLoader52(globalScope) {
  'use strict';

  /**
   * 创建 52 QUAD CONSTELLATION 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 3.6;

    // 1. 先创建四条闭合连线，再创建四颗发光球节点
    const svg = U.createRootSvg(container, '52 QUAD CONSTELLATION');
    const edges = [0, 1, 2, 3].map(() => U.createEl('line', {
      'stroke-width': 1.2,
      'stroke-linecap': 'round',
    }, svg));
    const nodes = [
      U.createGlowDot(svg, 3.1),
      U.createGlowDot(svg, 2.0),
      U.createGlowDot(svg, 2.65),
      U.createGlowDot(svg, 1.85),
    ];

    /**
     * 渲染单帧四节点空间四边形扭转。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 四颗节点在异面三维轨道上运动，使四边形在梯形、菱形与蝴蝶结之间连续折叠
      const pts = [
        U.project3D(17 * Math.cos(w), -11 * Math.cos(w * 0.5), 14 * Math.sin(w), 0.45, 0.3, -0.2, 180, 60, 60),
        U.project3D(15 * Math.cos(w + 1.65), 12 * Math.sin(w), 13 * Math.sin(w + 1.65), 0.55, -0.2, 0.25, 180, 60, 60),
        U.project3D(18 * Math.cos(-w + 3.1), 11 * Math.cos(w), 15 * Math.sin(-w + 3.1), 0.35, 0.4, 0.1, 180, 60, 60),
        U.project3D(14 * Math.cos(-w + 4.8), -12 * Math.sin(w), 12 * Math.sin(-w + 4.8), 0.62, -0.35, -0.15, 180, 60, 60),
      ];

      // 3. 更新四条四边形细边
      for (let i = 0; i < 4; i += 1) {
        const a = pts[i];
        const b = pts[(i + 1) % 4];
        const depth = U.clamp(((a.z + b.z) * 0.5 + 18) / 36, 0, 1);
        U.setAttrs(edges[i], {
          x1: a.x.toFixed(2),
          y1: a.y.toFixed(2),
          x2: b.x.toFixed(2),
          y2: b.y.toFixed(2),
          stroke: P.ink,
          'stroke-opacity': U.lerp(0.26, 0.65, depth).toFixed(2),
        });
      }

      // 4. 更新四颗大小与冷暖交替的发光星点
      const baseRadii = [3.15, 1.95, 2.65, 1.8];
      const warmWeights = [0.95, 0.15, 0.82, 0.25];
      for (let i = 0; i < 4; i += 1) {
        const p = pts[i];
        const depth = U.clamp((p.z + 18) / 36, 0, 1);
        const ww = warmWeights[i];
        U.renderGlowDot(
          nodes[i],
          p.x,
          p.y,
          baseRadii[i] * U.lerp(0.8, 1.18, depth),
          U.lerpColor(P.ink, P.accentHot, ww),
          P.accent,
          P.glowAlpha * (0.3 + 0.85 * ww),
          U.lerp(0.65, 1, depth)
        );
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'quad-constellation',
    index: '52',
    row: 9,
    col: 4,
    label: 'QUAD CONSTELLATION',
    titleZh: '四星折叠星宿',
    category: 'polyhedra',
    summary: '四颗冷暖交错的星体以极细四边弦首尾相接，在三维空间自如演绎四边形与蝶形翻折。',
    cycleSeconds: 3.6,
    create,
  });
}(window));
