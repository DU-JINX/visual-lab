/**
 * Loader 01 (R1C1) — PENDULUM ARC（单摆彗弧）
 * 顶部微锚点垂下纤细摆杆，末端珊瑚橙发光球沿底部圆弧大幅往复摆动，拖出锥形渐变彗尾。
 */
(function registerLoader01(globalScope) {
  'use strict';

  /**
   * 创建 01 PENDULUM ARC 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const pivotX = 56;
    const pivotY = 36;
    const length = 35;
    const maxAngle = 0.86;
    const cycle = 2.4;
    const trailSteps = 14;

    // 1. 初始化根画布、摆杆、顶部支点与锥形彗星组件
    const svg = U.createRootSvg(container, '01 PENDULUM ARC');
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
     * 计算指定时刻的摆锤末端平面坐标。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 摆球坐标
     */
    function bobPointAt(t) {
      const theta = maxAngle * Math.sin((t / cycle) * Math.PI * 2 + 0.35);
      return {
        x: pivotX + length * Math.sin(theta),
        y: pivotY + length * Math.cos(theta),
      };
    }

    /**
     * 渲染单帧摆杆姿态与圆弧彗尾。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 逆向回溯采样摆球历史轨迹，生成圆弧彗星拖尾点序列
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(bobPointAt(elapsed - i * 0.019));
      }

      // 3. 更新顶部支点、连接细杆与发光摆球彗尾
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
    id: 'pendulum-arc',
    index: '01',
    row: 1,
    col: 1,
    label: 'PENDULUM ARC',
    titleZh: '单摆彗弧',
    category: 'physics',
    summary: '上端固定微支点牵引纤细直杆，发光珊瑚球沿下弧线做简谐往复摆动，扫出柔顺锥形余晖。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
