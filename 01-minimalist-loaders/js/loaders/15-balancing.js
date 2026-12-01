/**
 * Loader 15 — BALANCING（跷跷板力学平衡）
 * 底部镂空三角支点承托黑色横杆，朱橘小球沿横杆左右滚动并伴随惯性相位滞后带动横杆倾摆寻平衡。
 */
(function registerBalancingLoader(globalScope) {
  'use strict';

  /**
   * 创建 15 BALANCING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const pivotX = TOKENS.centerX;
    const pivotY = 61;
    const beamHalfLen = 27.5;
    const dotR = TOKENS.dotRadius;
    const cycle = 2.5;

    // 1. 绘制底部固定镂空等腰三角支点、可旋转横杆与滚动橘球
    const svg = U.createRootSvg(container, '15 BALANCING Loader');
    U.createEl('polygon', {
      points: `${pivotX},${pivotY + 1} ${pivotX - 6.8},${pivotY + 13.5} ${pivotX + 6.8},${pivotY + 13.5}`,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linejoin': 'round',
    }, svg);

    const beam = U.createEl('line', {
      x1: pivotX - beamHalfLen,
      y1: pivotY,
      x2: pivotX + beamHalfLen,
      y2: pivotY,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const ball = U.createAccentDot(svg, dotR);

    /**
     * 根据累计时间计算小球滚动位移与带惯性滞后的横杆倾角。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 耦合简谐振荡：横杆倾角滞后于小球位置约 0.42 rad，还原重力驱动倾摆的真实惯性感
      const omega = (Math.PI * 2) / cycle;
      const phase = elapsed * omega;
      const rollDist = 20.5 * Math.sin(phase);
      const tiltRad = 0.215 * Math.sin(phase - 0.42);

      const cosA = Math.cos(tiltRad);
      const sinA = Math.sin(tiltRad);

      // 3. 更新横杆两端点与始终紧贴横杆上表面法向的橘球圆心
      U.setAttrs(beam, {
        x1: (pivotX - beamHalfLen * cosA).toFixed(2),
        y1: (pivotY - beamHalfLen * sinA).toFixed(2),
        x2: (pivotX + beamHalfLen * cosA).toFixed(2),
        y2: (pivotY + beamHalfLen * sinA).toFixed(2),
      });

      const normalOffset = dotR + TOKENS.strokeWidth * 0.5 + 0.5;
      const ballX = pivotX + rollDist * cosA + normalOffset * sinA;
      const ballY = pivotY + rollDist * sinA - normalOffset * cosA;
      U.setAttrs(ball, {
        cx: ballX.toFixed(2),
        cy: ballY.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'balancing',
    index: '15',
    label: 'BALANCING',
    titleZh: '动态平衡',
    summary: '三角支点上的黑色跷跷板随朱橘圆球左右滚移而产生带惯性滞后的重力倾摆，持续动态寻平衡。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
