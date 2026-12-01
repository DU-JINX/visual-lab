/**
 * Loader 17 — BLOB（多谐波液态有机变形体）
 * 基于 2/3/4/5 阶极坐标行波叠加与闭合 Catmull-Rom 三次样条插值生成的磁流体有机液滴。
 */
(function registerBlobLoader(globalScope) {
  'use strict';

  /**
   * 创建 17 BLOB 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const sampleCount = 36;
    const baseRadius = 18.4;
    const cycle = 3.2;

    // 1. 初始化闭合实心碳黑有机液滴路径
    const svg = U.createRootSvg(container, '17 BLOB Loader');
    const blobPath = U.createEl('path', {
      fill: '#181815',
    }, svg);

    /**
     * 根据累计时间采样多阶谐波极径并拟合闭合光滑贝塞尔曲线。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 所有时间角速度均取主周期整数倍（1w / 2w），保证液态蠕动复杂多变且严格无缝循环
      const w = (Math.PI * 2 * elapsed) / cycle;
      const pts = [];

      for (let i = 0; i < sampleCount; i += 1) {
        const theta = (Math.PI * 2 * i) / sampleCount;
        const r = baseRadius
          + 2.75 * Math.sin(3 * theta + w)
          + 2.05 * Math.cos(4 * theta - 2 * w)
          + 1.45 * Math.sin(5 * theta + 2 * w)
          + 1.05 * Math.cos(2 * theta - w);

        pts.push({
          x: cx + r * Math.cos(theta),
          y: cy + r * Math.sin(theta),
        });
      }

      // 3. 通过闭合三次样条生成边缘零折角的丝滑液态轮廓
      blobPath.setAttribute('d', U.closedSplinePath(pts, 1));
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'blob',
    index: '17',
    label: 'BLOB',
    titleZh: '液态有机变形体',
    summary: '在几何秩序中融入有机生命感：四组整数倍极坐标谐波叠加驱动轮廓起伏，经闭合 Catmull-Rom 样条拟合成丝滑磁流体形态。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
