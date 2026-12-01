/**
 * Loader 48 (R8C6) — TRIAD FLIP（逆转三星连杆）
 * 与第 08 格呈反向三维倾角翻转的三节点弹性三角网，珊瑚发光主节点牵引纤细弦线空间翻折。
 */
(function registerLoader48(globalScope) {
  'use strict';

  /**
   * 创建 48 TRIAD FLIP 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 3.3;

    // 1. 初始化三条细弦与三颗发光微球
    const svg = U.createRootSvg(container, '48 TRIAD FLIP');
    const lines = [0, 1, 2].map(() => U.createEl('line', {
      'stroke-width': 1.25,
      'stroke-linecap': 'round',
    }, svg));
    const nodes = [
      U.createGlowDot(svg, 3.15),
      U.createGlowDot(svg, 2.3),
      U.createGlowDot(svg, 1.95),
    ];

    /**
     * 渲染单帧逆转三星空间连杆。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = -(elapsed / cycle) * Math.PI * 2 + 1.9;

      // 2. 计算三颗节点在异面椭圆轨道上的透视投影
      const pts = [
        U.project3D(18 * Math.cos(w), -8 * Math.sin(w * 2), 15 * Math.sin(w), 0.58, -0.25, 0.3, 180, 60, 60),
        U.project3D(16 * Math.cos(w + 2.1), 10 * Math.sin(w), 14 * Math.sin(w + 2.1), 0.65, 0.35, -0.25, 180, 60, 60),
        U.project3D(15 * Math.cos(-w + 4.2), -11 * Math.cos(w), 13 * Math.sin(-w + 4.2), 0.38, -0.45, 0.15, 180, 60, 60),
      ];

      // 3. 更新三条连接细弦
      for (let i = 0; i < 3; i += 1) {
        const a = pts[i];
        const b = pts[(i + 1) % 3];
        const depth = U.clamp(((a.z + b.z) * 0.5 + 18) / 36, 0, 1);
        U.setAttrs(lines[i], {
          x1: a.x.toFixed(2),
          y1: a.y.toFixed(2),
          x2: b.x.toFixed(2),
          y2: b.y.toFixed(2),
          stroke: P.ink,
          'stroke-opacity': U.lerp(0.28, 0.68, depth).toFixed(2),
        });
      }

      // 4. 更新三颗节点（两暖橙微球 + 一象牙白微球）
      const baseRadii = [3.2, 2.35, 1.9];
      for (let i = 0; i < 3; i += 1) {
        const p = pts[i];
        const depth = U.clamp((p.z + 18) / 36, 0, 1);
        const warmWeight = i === 0 ? 1 : (i === 1 ? 0.68 : 0.2);
        U.renderGlowDot(
          nodes[i],
          p.x,
          p.y,
          baseRadii[i] * U.lerp(0.8, 1.18, depth),
          U.lerpColor(P.ink, P.accentHot, warmWeight),
          P.accent,
          P.glowAlpha * (0.35 + 0.8 * warmWeight),
          U.lerp(0.65, 1, depth)
        );
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'triad-flip',
    index: '48',
    row: 8,
    col: 6,
    label: 'TRIAD FLIP',
    titleZh: '逆转三星连杆',
    category: 'polyhedra',
    summary: '双暖橙微球与象牙伴星以纤细三角弦相连，沿逆向异面轨道不停舒张翻折。',
    cycleSeconds: 3.3,
    create,
  });
}(window));
