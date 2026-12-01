/**
 * Loader 11 (R2C5) — CUBE TURNTABLE（立式转台方盒）
 * 近水平俯视角的直立透视立方盒匀速水平自转，伴随轻微俯仰呼吸与前景棱线珊瑚流光。
 */
(function registerLoader11(globalScope) {
  'use strict';

  /**
   * 创建 11 CUBE TURNTABLE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const half = 14.5;
    const cycle = 4.6;
    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    // 1. 初始化 12 条棱与 8 个顶点圆珠
    const svg = U.createRootSvg(container, '11 CUBE TURNTABLE');
    const edgeEls = edges.map(() => U.createEl('line', { 'stroke-linecap': 'round' }, svg));
    const cornerDots = verts.map(() => U.createEl('circle', { r: 1.8 }, svg));

    /**
     * 渲染单帧水平自转透视立方体。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const phase = (elapsed / cycle) * Math.PI * 2 + 2.4;
      const rx = 0.28 + 0.16 * Math.sin(phase);
      const ry = phase;
      const rz = 0.05 * Math.sin(phase * 2);
      const warmPulse = Math.pow(0.5 + 0.5 * Math.sin(phase - 0.3), 2.0);

      // 2. 透视投影并按 Z 景深绘制棱线
      const proj = verts.map(([x, y, z]) => U.project3D(x * half, y * half, z * half, rx, ry, rz, 165, 60, 60));
      const sorted = edges.map(([a, b]) => ({
        pa: proj[a],
        pb: proj[b],
        z: (proj[a].z + proj[b].z) * 0.5,
      })).sort((m, n) => m.z - n.z);

      const frontColor = U.lerpColor(P.ink, P.accent, warmPulse * 0.92);
      const backColor = U.lerpColor(P.track, P.accentDeep, warmPulse * 0.45);

      for (let i = 0; i < 12; i += 1) {
        const item = sorted[i];
        const depth = U.clamp((item.z + half * 1.45) / (half * 2.9), 0, 1);
        U.setAttrs(edgeEls[i], {
          x1: item.pa.x.toFixed(2),
          y1: item.pa.y.toFixed(2),
          x2: item.pb.x.toFixed(2),
          y2: item.pb.y.toFixed(2),
          stroke: U.lerpColor(backColor, frontColor, depth),
          'stroke-width': U.lerp(1.1, 1.85, depth).toFixed(2),
        });
      }

      // 3. 更新八颗顶点微珠透视明暗
      for (let i = 0; i < 8; i += 1) {
        const p = proj[i];
        const depth = U.clamp((p.z + half * 1.45) / (half * 2.9), 0, 1);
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
    id: 'cube-turntable',
    index: '11',
    row: 2,
    col: 5,
    label: 'CUBE TURNTABLE',
    titleZh: '立式转台方盒',
    category: 'polyhedra',
    summary: '保持竖直立柱姿态平稳水平自转的透视方盒，前后双面窗格交错间流淌温暖珊瑚棱光。',
    cycleSeconds: 4.6,
    create,
  });
}(window));
