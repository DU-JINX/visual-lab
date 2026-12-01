/**
 * Loader 06 (R1C6) — CUBE TUMBLE（双轴透视立方）
 * 12 条透视棱线与 8 颗角点组成的线框立方体绕 X/Y 轴翻滚，正面朝前对齐时泛起珊瑚橙脉冲。
 */
(function registerLoader06(globalScope) {
  'use strict';

  /**
   * 创建 06 CUBE TUMBLE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const half = 14.8;
    const cycle = 4.8;
    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    // 1. 预创建 12 条棱线与 8 颗角顶点圆球
    const svg = U.createRootSvg(container, '06 CUBE TUMBLE');
    const edgeEls = edges.map(() => U.createEl('line', { 'stroke-linecap': 'round' }, svg));
    const cornerDots = verts.map(() => U.createEl('circle', { r: 1.8 }, svg));

    /**
     * 渲染单帧 3D 线框投影、景深明暗与色温脉冲。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const phase = (elapsed / cycle) * Math.PI * 2;
      const rx = 0.55 + 0.42 * Math.sin(phase);
      const ry = phase;
      const rz = 0.32 * Math.cos(phase * 0.5);
      const warmPulse = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 - 0.6), 2.2);

      // 2. 投影 8 个角点并按 Z 景深排序绘制 12 条棱
      const proj = verts.map(([x, y, z]) => U.project3D(x * half, y * half, z * half, rx, ry, rz, 175, 60, 60));
      const sorted = edges.map(([a, b]) => ({
        pa: proj[a],
        pb: proj[b],
        z: (proj[a].z + proj[b].z) * 0.5,
      })).sort((m, n) => m.z - n.z);

      const frontColor = U.lerpColor(P.ink, P.accent, warmPulse * 0.9);
      const backColor = U.lerpColor(P.track, P.accentDeep, warmPulse * 0.45);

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

      // 3. 更新 8 颗角顶点亮珠尺寸与景深色温
      for (let i = 0; i < 8; i += 1) {
        const p = proj[i];
        const depth = U.clamp((p.z + half * 1.5) / (half * 3), 0, 1);
        U.setAttrs(cornerDots[i], {
          cx: p.x.toFixed(2),
          cy: p.y.toFixed(2),
          r: U.lerp(1.2, 2.25, depth).toFixed(2),
          fill: U.lerpColor(P.inkSoft, U.lerpColor(P.ink, P.accentHot, 0.55 + 0.45 * warmPulse), depth),
          'fill-opacity': U.lerp(0.45, 1, depth).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'cube-tumble',
    index: '06',
    row: 1,
    col: 6,
    label: 'CUBE TUMBLE',
    titleZh: '双轴透视立方',
    category: 'polyhedra',
    summary: '带八颗顶点微珠的真三维透视线框立方体，随双轴翻滚呈现细腻远近层次与珊瑚色温呼吸。',
    cycleSeconds: 4.8,
    create,
  });
}(window));
