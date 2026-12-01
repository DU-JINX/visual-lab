/**
 * Loader 14 — WAVE（高斯波包脉冲行波）
 * 水平绷紧的极简弦线上，一束受高斯包络调制的简谐波包自左端平滑注入、穿过中心并自右端消散。
 */
(function registerWaveLoader(globalScope) {
  'use strict';

  /**
   * 创建 14 WAVE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cy = TOKENS.centerY;
    const xLeft = 20;
    const xRight = 100;
    const totalWidth = xRight - xLeft;
    const samples = 88;
    const cycle = 1.85;

    // 1. 初始化单根高精度连续波形路径
    const svg = U.createRootSvg(container, '14 WAVE Loader');
    const wavePath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': 2.05,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    /**
     * 根据累计时间计算高斯包络中心位置并采样整条弦线位移。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 波包中心由左边界外侧匀速推进至右边界外侧，保证入场与离场完全平顺
      const p = U.mod(elapsed, cycle) / cycle;
      const packetCenter = U.lerp(xLeft - 14, xRight + 14, p);
      const sigma = 7.8;
      const amplitude = 11.4;

      // 3. 逐点计算端点固定约束 × 高斯钟形包络 × 高频载波
      const pts = [];
      for (let i = 0; i <= samples; i += 1) {
        const u = i / samples;
        const x = xLeft + u * totalWidth;
        const dist = x - packetCenter;
        const gaussian = Math.exp(-(dist * dist) / (2 * sigma * sigma));
        const endTaper = Math.pow(Math.sin(Math.PI * u), 0.55);
        const carrier = Math.sin(0.52 * dist - p * Math.PI * 4);
        const y = cy + amplitude * gaussian * endTaper * carrier;
        pts.push({ x, y });
      }

      wavePath.setAttribute('d', U.pointsToPath(pts, false));
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'wave',
    index: '14',
    label: 'WAVE',
    titleZh: '高斯行波脉冲',
    summary: '一束局部化的高斯调制波包沿水平静默基线自左向右传播，波峰经过处激起三道清脆涟漪，过后重归绝对水平。',
    cycleSeconds: 1.85,
    create,
  });
}(window));
