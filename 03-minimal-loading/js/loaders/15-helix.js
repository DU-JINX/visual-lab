/**
 * Loader 15 — HELIX（三维双螺旋景深缠绕）
 * 两条相位相差 180° 的三维正弦螺旋链横向缠绕旋转，微元线段按实时 Z 景深排序，前实黑后银灰自然交叠。
 */
(function registerHelixLoader(globalScope) {
  'use strict';

  /**
   * 创建 15 HELIX 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cy = TOKENS.centerY;
    const xLeft = 27;
    const xRight = 93;
    const helixSpan = xRight - xLeft;
    const turns = 2.75;
    const radius = 12.2;
    const segmentsPerStrand = 44;
    const cycle = 1.5;

    // 1. 为双链预创建微元线段池，以支撑逐帧三维遮挡排序
    const svg = U.createRootSvg(container, '15 HELIX Loader');
    const helixGroup = U.createEl('g', {}, svg);
    const segmentPool = [];

    for (let strand = 0; strand < 2; strand += 1) {
      for (let i = 0; i < segmentsPerStrand; i += 1) {
        const lineEl = U.createEl('line', {
          'stroke-linecap': 'round',
        }, helixGroup);
        segmentPool.push({ strand, index: i, el: lineEl });
      }
    }

    /**
     * 根据累计时间求解双螺旋三维空间微元并按深度重排绘制。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 计算两条互补相位螺旋链在 44 个分段上的投影坐标与法向 Z 深度
      const phaseSpin = -(Math.PI * 2 * elapsed) / cycle;
      const drawItems = [];

      for (let k = 0; k < segmentPool.length; k += 1) {
        const seg = segmentPool[k];
        const u0 = seg.index / segmentsPerStrand;
        const u1 = (seg.index + 1.06) / segmentsPerStrand;
        const strandOffset = seg.strand * Math.PI;

        const theta0 = u0 * Math.PI * 2 * turns + phaseSpin + strandOffset;
        const theta1 = u1 * Math.PI * 2 * turns + phaseSpin + strandOffset;
        const thetaMid = (theta0 + theta1) * 0.5;

        const x0 = xLeft + u0 * helixSpan;
        const x1 = xLeft + Math.min(1, u1) * helixSpan;
        const y0 = cy + radius * Math.sin(theta0);
        const y1 = cy + radius * Math.sin(theta1);
        const zMid = Math.cos(thetaMid);

        drawItems.push({
          el: seg.el,
          x0,
          y0,
          x1,
          y1,
          z: zMid,
        });
      }

      // 3. 按景深由远到近排序，使前景碳黑链条精准跨过背景银灰链条
      drawItems.sort((a, b) => a.z - b.z);

      for (let i = 0; i < drawItems.length; i += 1) {
        const item = drawItems[i];
        const depthNorm = (item.z + 1) * 0.5;
        U.setAttrs(item.el, {
          x1: item.x0.toFixed(2),
          y1: item.y0.toFixed(2),
          x2: item.x1.toFixed(2),
          y2: item.y1.toFixed(2),
          stroke: U.lerpColor('#AEAEA8', TOKENS.ink, Math.pow(depthNorm, 1.05)),
          'stroke-width': U.lerp(1.12, 2.1, depthNorm).toFixed(2),
        });
        helixGroup.appendChild(item.el);
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'helix',
    index: '15',
    label: 'HELIX',
    titleZh: '双螺旋景深缠绕',
    summary: '双股互补三维正弦螺旋沿水平轴连续拧转，微元级景深排序令前景黑链与远景银链呈现出立体丝带交织感。',
    cycleSeconds: 1.5,
    create,
  });
}(window));
