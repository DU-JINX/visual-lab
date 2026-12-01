/**
 * Loader 07 — RIPPLE（7×7 点阵径向波纹）
 * 49 枚等距圆点组成的 7×7 矩阵，周期性由中心向外扩散径向脉冲波峰，驱动点径与明暗呼吸。
 */
(function registerRippleLoader(globalScope) {
  'use strict';

  /**
   * 创建 07 RIPPLE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const gridSize = 7;
    const halfIdx = (gridSize - 1) / 2;
    const spacing = 8.1;
    const cycle = 1.3;
    const wavePeriod = 5.6;

    // 1. 构建 7×7 点阵并预计算每个格点到中心的欧氏距离
    const svg = U.createRootSvg(container, '07 RIPPLE Loader');
    const dots = [];

    for (let row = 0; row < gridSize; row += 1) {
      for (let col = 0; col < gridSize; col += 1) {
        const dx = col - halfIdx;
        const dy = row - halfIdx;
        const x = TOKENS.centerX + dx * spacing;
        const y = TOKENS.centerY + dy * spacing;
        const dist = Math.hypot(dx, dy);

        const circleEl = U.createEl('circle', {
          cx: x.toFixed(2),
          cy: y.toFixed(2),
          r: 1,
          fill: TOKENS.ink,
        }, svg);

        dots.push({ el: circleEl, dist });
      }
    }

    /**
     * 根据累计时间计算径向高斯波峰位置并更新 49 枚圆点半径与色深。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 波峰沿径向由 0 向外推进，周期折叠保证下一道波自中心无缝涌出
      const crestPos = (elapsed / cycle) * wavePeriod;

      for (let i = 0; i < dots.length; i += 1) {
        const item = dots[i];
        const wrappedDelta = U.mod(item.dist - crestPos + wavePeriod * 0.5, wavePeriod) - wavePeriod * 0.5;
        const energy = Math.exp(-(wrappedDelta * wrappedDelta) / (2 * 0.88 * 0.88));
        const radius = U.lerp(0.62, 2.85, energy);
        const fill = U.lerpColor('#A4A49E', TOKENS.ink, Math.pow(energy, 0.55));

        // 3. 更新单个采样点的圆径与灰度
        U.setAttrs(item.el, {
          r: radius.toFixed(2),
          fill,
        });
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'ripple',
    index: '07',
    label: 'RIPPLE',
    titleZh: '点阵径向波纹',
    summary: '7×7 几何圆点矩阵受中心点源激发，环形高斯波峰沿欧氏半径匀速外扩，点径在微尘与实黑圆珠间连续脉动。',
    cycleSeconds: 1.3,
    create,
  });
}(window));
