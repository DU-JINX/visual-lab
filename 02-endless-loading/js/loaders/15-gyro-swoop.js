/**
 * Loader 15 (R3C3) — GYRO SWOOP（陀螺星轨彗星）
 * 两道交叉倾斜的幽灵椭圆环构成三维陀螺仪，发光粗尾彗星沿进动空间轨道高速俯冲掠过。
 */
(function registerLoader15(globalScope) {
  'use strict';

  /**
   * 创建 15 GYRO SWOOP 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.1;
    const trailSteps = 16;

    // 1. 初始化两道交叉倾角参考环与三维俯冲彗星
    const svg = U.createRootSvg(container, '15 GYRO SWOOP');
    const ringA = U.createEl('ellipse', {
      cx: 60,
      cy: 60,
      rx: 23.5,
      ry: 9.2,
      transform: 'rotate(-32 60 60)',
      'stroke-width': 1.05,
    }, svg);
    const ringB = U.createEl('ellipse', {
      cx: 60,
      cy: 60,
      rx: 23.5,
      ry: 9.2,
      transform: 'rotate(34 60 60)',
      'stroke-width': 1.05,
    }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 求指定时刻在进动三维轨道上的投影点。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 投影坐标
     */
    function orbitPointAt(t) {
      const a = (t / cycle) * Math.PI * 2;
      const precess = (t / (cycle * 4)) * Math.PI * 2;
      const p = U.project3D(
        23.5 * Math.cos(a),
        0,
        23.5 * Math.sin(a),
        1.16,
        0.18 * Math.sin(precess),
        -0.56 + 0.48 * Math.sin(precess),
        175,
        60,
        60
      );
      return { x: p.x, y: p.y };
    }

    /**
     * 渲染单帧双交叉陀螺环与掠影彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 采样彗星高速俯冲轨迹
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(orbitPointAt(elapsed - i * 0.022));
      }

      // 3. 更新交叉暗轨与宽幅流光彗星
      U.setAttrs(ringA, { stroke: P.track, 'stroke-opacity': '0.68' });
      U.setAttrs(ringB, { stroke: P.track, 'stroke-opacity': '0.52' });
      U.renderComet(comet, pts, P, { headRadius: 3.1, headWidth: 4.5, tailWidth: 0.55 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'gyro-swoop',
    index: '15',
    row: 3,
    col: 3,
    label: 'GYRO SWOOP',
    titleZh: '陀螺星轨彗星',
    category: 'cosmos',
    summary: '交叉双椭圆暗轨构筑立体陀螺场，炽白至珊瑚橙的宽幅彗尾沿进动轨道高速俯冲盘旋。',
    cycleSeconds: 2.1,
    create,
  });
}(window));
