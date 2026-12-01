/**
 * Loader 03 — PENDULUM（九球相位摆浪 / Pendulum Wave）
 * 9 根摆长递减的单摆按等差谐波频率同时摆动，周期性涌现同相齐摆、V 字聚拢与交错网格奇观。
 */
(function registerPendulumLoader(globalScope) {
  'use strict';

  /**
   * 创建 03 PENDULUM 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const count = 9;
    const topY = 35;
    const pivotSpacing = 5.4;
    const waveCycle = 9.6;
    const baseOscillations = 6;
    const maxAngle = 0.34;

    // 1. 初始化 SVG 画布、顶部极细横梁与 9 组摆线和摆锤球
    const svg = U.createRootSvg(container, '03 PENDULUM Loader');
    const leftPivotX = TOKENS.centerX - ((count - 1) * pivotSpacing) / 2;
    const rightPivotX = TOKENS.centerX + ((count - 1) * pivotSpacing) / 2;

    U.createEl('line', {
      x1: (leftPivotX - 2).toFixed(2),
      y1: topY,
      x2: (rightPivotX + 2).toFixed(2),
      y2: topY,
      stroke: TOKENS.track,
      'stroke-width': 1.1,
      'stroke-linecap': 'round',
    }, svg);

    const stringGroup = U.createEl('g', {}, svg);
    const bobGroup = U.createEl('g', {}, svg);
    const pendulums = [];

    for (let i = 0; i < count; i += 1) {
      const pivotX = leftPivotX + i * pivotSpacing;
      const rodLength = 41.2 - i * 0.42;
      const lineEl = U.createEl('line', {
        x1: pivotX.toFixed(2),
        y1: topY,
        x2: pivotX.toFixed(2),
        y2: (topY + rodLength).toFixed(2),
        stroke: '#7A7A74',
        'stroke-width': 0.92,
      }, stringGroup);

      const bobEl = U.createEl('circle', {
        cx: pivotX.toFixed(2),
        cy: (topY + rodLength).toFixed(2),
        r: 2.3,
        fill: TOKENS.ink,
      }, bobGroup);

      pendulums.push({
        pivotX,
        rodLength,
        oscillations: baseOscillations + i,
        lineEl,
        bobEl,
      });
    }

    /**
     * 根据累计时间渲染全部 9 个单摆的瞬时角度与坐标。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 赋予初始相位偏移使首屏即呈现丰富交错，并随时间自然过渡至齐摆与驻波
      const shiftedTime = elapsed + 2.35;
      for (let i = 0; i < count; i += 1) {
        const item = pendulums[i];
        const omega = (Math.PI * 2 * item.oscillations) / waveCycle;
        const theta = maxAngle * Math.cos(omega * shiftedTime);
        const bobX = item.pivotX + item.rodLength * Math.sin(theta);
        const bobY = topY + item.rodLength * Math.cos(theta);

        // 3. 同步更新悬线端点与碳黑摆球位置
        U.setAttrs(item.lineEl, {
          x2: bobX.toFixed(2),
          y2: bobY.toFixed(2),
        });
        U.setAttrs(item.bobEl, {
          cx: bobX.toFixed(2),
          cy: bobY.toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'pendulum',
    index: '03',
    label: 'PENDULUM',
    titleZh: '九球相位摆浪',
    summary: '经典马赫摆浪（Pendulum Wave）物理模型：9 颗等距悬挂、摆长递减的摆球按整数倍差频摆动，循环演化出齐摆、V 型汇聚与交错网格。',
    cycleSeconds: 9.6,
    create,
  });
}(window));
