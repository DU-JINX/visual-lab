/**
 * Loader 07 (R2C1) — CUBE DIAGONAL（斜轴顶点立方）
 * 沿空间体对角线倾角旋转的透视线框立方体，与 06 形成错拍呼应，转过菱形对称面时点亮珊瑚棱光。
 */
(function registerLoader07(globalScope) {
  'use strict';

  /**
   * 创建 07 CUBE DIAGONAL 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const half = 14.6;
    const cycle = 5.2;
    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    // 1. 初始化 12 条棱与 8 个角点圆珠
    const svg = U.createRootSvg(container, '07 CUBE DIAGONAL');
    const edgeEls = edges.map(() => U.createEl('line', { 'stroke-linecap': 'round' }, svg));
    const cornerDots = verts.map(() => U.createEl('circle', { r: 1.8 }, svg));

    /**
     * 渲染单帧斜轴旋转立方体投影。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const phase = (elapsed / cycle) * Math.PI * 2 + 1.35;
      const rx = 0.78 * Math.cos(phase * 0.5);
      const ry = -phase;
      const rz = 0.62 + 0.25 * Math.sin(phase);
      const warmPulse = Math.pow(0.5 + 0.5 * Math.cos(phase * 2 + 0.8), 2.4);

      // 2. 投影并按景深从远到近排序棱线
      const proj = verts.map(([x, y, z]) => U.project3D(x * half, y * half, z * half, rx, ry, rz, 175, 60, 60));
      const sorted = edges.map(([a, b]) => ({
        pa: proj[a],
        pb: proj[b],
        z: (proj[a].z + proj[b].z) * 0.5,
      })).sort((m, n) => m.z - n.z);

      const frontColor = U.lerpColor(P.ink, P.accent, warmPulse * 0.88);
      const backColor = U.lerpColor(P.track, P.accentDeep, warmPulse * 0.4);

      for (let i = 0; i < 12; i += 1) {
        const item = sorted[i];
        const depth = U.clamp((item.z + half * 1.5) / (half * 3), 0, 1);
        U.setAttrs(edgeEls[i], {
          x1: item.pa.x.toFixed(2),
          y1: item.pa.y.toFixed(2),
          x2: item.pb.x.toFixed(2),
          y2: item.pb.y.toFixed(2),
          stroke: U.lerpColor(backColor, frontColor, depth),
          'stroke-width': U.lerp(1.1, 1.85, depth).toFixed(2),
        });
      }

      // 3. 更新 8 个角点微珠的透视半径与高亮色
      for (let i = 0; i < 8; i += 1) {
        const p = proj[i];
        const depth = U.clamp((p.z + half * 1.5) / (half * 3), 0, 1);
        U.setAttrs(cornerDots[i], {
          cx: p.x.toFixed(2),
          cy: p.y.toFixed(2),
          r: U.lerp(1.2, 2.25, depth).toFixed(2),
          fill: U.lerpColor(P.inkSoft, U.lerpColor(P.ink, P.accentHot, 0.5 + 0.5 * warmPulse), depth),
          'fill-opacity': U.lerp(0.42, 1, depth).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'cube-diagonal',
    index: '07',
    row: 2,
    col: 1,
    label: 'CUBE DIAGONAL',
    titleZh: '斜轴顶点立方',
    category: 'polyhedra',
    summary: '绕 45° 斜倾轴反向自旋的透视立方体，八颗顶点亮珠在空间交错间勾勒立体几何秩序。',
    cycleSeconds: 5.2,
    create,
  });
}(window));
