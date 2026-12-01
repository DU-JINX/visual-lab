/**
 * Loader 50 (R9C2) — PENDULUM COUNTER（镜像反相单摆）
 * 偏右上方微锚点垂下细长摆杆，与首行第 01 格呈镜像反相左右摆荡，底部扫出温润珊瑚彗尾。
 */
(function registerLoader50(globalScope) {
  'use strict';

  /**
   * 创建 50 PENDULUM COUNTER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const pivotX = 64;
    const pivotY = 36;
    const length = 35;
    const maxAngle = 0.86;
    const cycle = 2.4;
    const trailSteps = 14;

    // 1. 初始化偏右支点、细摆杆与渐变彗星
    const svg = U.createRootSvg(container, '50 PENDULUM COUNTER');
    const rod = U.createEl('line', {
      x1: pivotX,
      y1: pivotY,
      'stroke-width': 1.35,
      'stroke-linecap': 'round',
    }, svg);
    const pivotDot = U.createEl('circle', {
      cx: pivotX,
      cy: pivotY,
      r: 1.75,
    }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 求指定时刻反相单摆末端的平面坐标。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 摆球坐标
     */
    function bobPointAt(t) {
      const theta = -maxAngle * Math.sin((t / cycle) * Math.PI * 2 + 0.35);
      return {
        x: pivotX + length * Math.sin(theta),
        y: pivotY + length * Math.cos(theta),
      };
    }

    /**
     * 渲染单帧镜像单摆与弧形彗尾。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 采样历史圆弧轨迹点
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(bobPointAt(elapsed - i * 0.019));
      }

      // 3. 更新支点、摆杆与发光摆球
      U.setAttrs(pivotDot, { fill: P.ink, 'fill-opacity': '0.88' });
      U.setAttrs(rod, {
        x2: pts[0].x.toFixed(2),
        y2: pts[0].y.toFixed(2),
        stroke: P.ink,
        'stroke-opacity': '0.58',
      });
      U.renderComet(comet, pts, P, { headRadius: 3.35, headWidth: 4.1, tailWidth: 0.55 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'pendulum-counter',
    index: '50',
    row: 9,
    col: 2,
    label: 'PENDULUM COUNTER',
    titleZh: '镜像反相单摆',
    category: 'physics',
    summary: '右上支点牵引的镜像物理钟摆，与首行第 01 格保持严格左右对称摆荡，首尾遥相呼应。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
