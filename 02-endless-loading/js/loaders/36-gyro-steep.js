/**
 * Loader 36 (R6C6) — GYRO STEEP（高倾角星环掠影）
 * 陡峭对角倾斜的双交叉椭圆暗轨上，宽头细尾的炽白珊瑚彗星做高倾角三维回旋俯冲。
 */
(function registerLoader36(globalScope) {
  'use strict';

  /**
   * 创建 36 GYRO STEEP 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.15;
    const trailSteps = 16;

    // 1. 初始化高倾角交叉椭圆参考轨与彗星
    const svg = U.createRootSvg(container, '36 GYRO STEEP');
    const ringA = U.createEl('ellipse', {
      cx: 60,
      cy: 60,
      rx: 23.5,
      ry: 8.8,
      transform: 'rotate(58 60 60)',
      'stroke-width': 1.05,
    }, svg);
    const ringB = U.createEl('ellipse', {
      cx: 60,
      cy: 60,
      rx: 23.5,
      ry: 8.8,
      transform: 'rotate(-22 60 60)',
      'stroke-width': 1.05,
    }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 求指定时刻在高倾角三维轨道上的投影坐标。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 投影坐标
     */
    function orbitPointAt(t) {
      const a = -(t / cycle) * Math.PI * 2 + 1.4;
      const precess = (t / (cycle * 4)) * Math.PI * 2;
      const p = U.project3D(
        23.5 * Math.cos(a),
        0,
        23.5 * Math.sin(a),
        1.18,
        0.2 * Math.cos(precess),
        1.02 + 0.35 * Math.sin(precess),
        175,
        60,
        60
      );
      return { x: p.x, y: p.y };
    }

    /**
     * 渲染单帧高倾角陀螺环与彗星长尾。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 采样彗星高倾角俯冲轨迹
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(orbitPointAt(elapsed - i * 0.022));
      }

      // 3. 更新暗轨与彗星
      U.setAttrs(ringA, { stroke: P.track, 'stroke-opacity': '0.68' });
      U.setAttrs(ringB, { stroke: P.track, 'stroke-opacity': '0.48' });
      U.renderComet(comet, pts, P, { headRadius: 3.1, headWidth: 4.5, tailWidth: 0.55 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'gyro-steep',
    index: '36',
    row: 6,
    col: 6,
    label: 'GYRO STEEP',
    titleZh: '高倾角星环掠影',
    category: 'cosmos',
    summary: '58° 陡峭斜置的三维星环轨道上，宽幅流光彗星沿大纵深弧线疾驰而过。',
    cycleSeconds: 2.15,
    create,
  });
}(window));
