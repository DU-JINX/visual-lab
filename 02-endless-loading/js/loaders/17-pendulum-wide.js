/**
 * Loader 17 (R3C5) — PENDULUM WIDE（宽幅钟摆掠影）
 * 偏左上方锚点牵引细长摆臂，以更大张角与反拍相位横扫底部弧面，拖出勺状渐变珊瑚光弧。
 */
(function registerLoader17(globalScope) {
  'use strict';

  /**
   * 创建 17 PENDULUM WIDE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const pivotX = 53;
    const pivotY = 36;
    const length = 35.5;
    const maxAngle = 0.96;
    const cycle = 2.6;
    const trailSteps = 15;

    // 1. 初始化支点、摆杆与宽幅圆弧彗星
    const svg = U.createRootSvg(container, '17 PENDULUM WIDE');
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
     * 计算指定时刻的摆球位置。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 摆球坐标
     */
    function bobPointAt(t) {
      const theta = maxAngle * Math.sin((t / cycle) * Math.PI * 2 + 2.55);
      return {
        x: pivotX + length * Math.sin(theta),
        y: pivotY + length * Math.cos(theta),
      };
    }

    /**
     * 渲染单帧钟摆与长弧余晖。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 采样连续圆弧尾迹点
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(bobPointAt(elapsed - i * 0.02));
      }

      // 3. 更新支点细线与发光彗球
      U.setAttrs(pivotDot, { fill: P.ink, 'fill-opacity': '0.88' });
      U.setAttrs(rod, {
        x2: pts[0].x.toFixed(2),
        y2: pts[0].y.toFixed(2),
        stroke: P.ink,
        'stroke-opacity': '0.56',
      });
      U.renderComet(comet, pts, P, { headRadius: 3.4, headWidth: 4.2, tailWidth: 0.55 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'pendulum-wide',
    index: '17',
    row: 3,
    col: 5,
    label: 'PENDULUM WIDE',
    titleZh: '宽幅钟摆掠影',
    category: 'physics',
    summary: '更大摆角与错拍节奏的物理单摆，底部反转点悬停蓄力后疾速划出饱满珊瑚光弧。',
    cycleSeconds: 2.6,
    create,
  });
}(window));
