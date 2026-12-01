/**
 * Loader 09 — MOIRE（双同心圆莫尔干涉纹）
 * 两组各 12 圈高密度同心极细圆环，圆心对称偏离并缓慢公转，纯粹依靠几何叠加产生真实光学莫尔条纹。
 */
(function registerMoireLoader(globalScope) {
  'use strict';

  /**
   * 创建 09 MOIRE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const ringCount = 12;
    const innerRadius = 2.6;
    const ringStep = 2.05;
    const cycle = 4.2;

    // 1. 初始化两组完全对称的 12 圈同心细环容器
    const svg = U.createRootSvg(container, '09 MOIRE Loader');
    const groupA = U.createEl('g', {}, svg);
    const groupB = U.createEl('g', {}, svg);

    for (let i = 0; i < ringCount; i += 1) {
      const r = (innerRadius + i * ringStep).toFixed(2);
      const attrs = {
        cx,
        cy,
        r,
        stroke: '#1B1B17',
        'stroke-width': 0.86,
      };
      U.createEl('circle', attrs, groupA);
      U.createEl('circle', attrs, groupB);
    }

    /**
     * 根据累计时间平移两组同心圆心，激发动态光学莫尔干涉图样。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 偏心距由完全同心重合（0）平滑拉开至峰值（5.4），同时分离轴角缓慢旋转
      const p = U.mod(elapsed, cycle) / cycle;
      const separation = 5.4 * Math.sin(Math.PI * p);
      const axisAngle = -0.68 + Math.PI * p;

      const dx = separation * Math.cos(axisAngle);
      const dy = separation * Math.sin(axisAngle);

      // 3. 对称更新两组圆环的平移动画矩阵
      groupA.setAttribute('transform', `translate(${(-dx).toFixed(2)} ${(-dy).toFixed(2)})`);
      groupB.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'moire',
    index: '09',
    label: 'MOIRE',
    titleZh: '双同心圆莫尔纹',
    summary: '两组 12 圈精密同心细圆环自完全重合缓缓错位并旋转分离轴，无需额外纹理即可涌现迷人的光学莫尔干涉花纹。',
    cycleSeconds: 4.2,
    create,
  });
}(window));
