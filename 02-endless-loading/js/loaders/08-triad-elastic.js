/**
 * Loader 08 (R2C2) — TRIAD ELASTIC（三星弹性连杆）
 * 三颗大小错落的发光节点沿异面三维轨道运行，三条极细连线随之拉伸、翻转与折叠。
 */
(function registerLoader08(globalScope) {
  'use strict';

  /**
   * 创建 08 TRIAD ELASTIC 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 3.4;

    // 1. 先绘制三条细连接弦，再挂载三颗带柔和光晕的球体节点
    const svg = U.createRootSvg(container, '08 TRIAD ELASTIC');
    const lines = [0, 1, 2].map(() => U.createEl('line', {
      'stroke-width': 1.25,
      'stroke-linecap': 'round',
    }, svg));
    const nodes = [
      U.createGlowDot(svg, 3.2),
      U.createGlowDot(svg, 2.2),
      U.createGlowDot(svg, 2.0),
    ];

    /**
     * 渲染单帧三星轨道投影与三角形连杆。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 计算三颗节点在错位 3D 椭圆上的屏幕投影
      const pts = [
        U.project3D(19 * Math.cos(w), 6 * Math.sin(w * 2), 14 * Math.sin(w), 0.5, 0.2, -0.2, 180, 60, 60),
        U.project3D(16 * Math.cos(w + 2.15), -9 * Math.sin(w), 15 * Math.sin(w + 2.15), 0.7, -0.3, 0.35, 180, 60, 60),
        U.project3D(14 * Math.cos(-w + 4.1), 11 * Math.cos(w), 13 * Math.sin(-w + 4.1), 0.4, 0.5, 0.1, 180, 60, 60),
      ];

      // 3. 更新三条三角形连线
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

      // 4. 更新一颗主珊瑚橙球与两颗象牙/浅桃伴星
      const baseRadii = [3.25, 2.2, 1.95];
      for (let i = 0; i < 3; i += 1) {
        const p = pts[i];
        const depth = U.clamp((p.z + 18) / 36, 0, 1);
        const isMain = i === 0;
        const coreColor = isMain ? P.accentHot : U.lerpColor(P.ink, P.accentHot, 0.28);
        U.renderGlowDot(
          nodes[i],
          p.x,
          p.y,
          baseRadii[i] * U.lerp(0.8, 1.18, depth),
          coreColor,
          isMain ? P.accent : P.ink,
          isMain ? P.glowAlpha * 1.15 : P.glowAlpha * 0.35,
          U.lerp(0.65, 1, depth)
        );
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'triad-elastic',
    index: '08',
    row: 2,
    col: 2,
    label: 'TRIAD ELASTIC',
    titleZh: '三星弹性连杆',
    category: 'polyhedra',
    summary: '一颗珊瑚主星与两颗微星沿三维异面轨道游走，极细三角弦线随之弹性伸缩与翻转。',
    cycleSeconds: 3.4,
    create,
  });
}(window));
