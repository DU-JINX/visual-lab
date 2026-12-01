/**
 * Loader 04 — CONNECTING（心电连接脉冲）
 * 右侧朱橘探针周期性发射标准 P-QRS-T 心电脉冲，波形自右向左连续平移并在左尾端柔和淡出。
 */
(function registerConnectingLoader(globalScope) {
  'use strict';

  /**
   * 创建 04 CONNECTING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const xStart = 24;
    const xEnd = 89;
    const baseY = 58;
    const cycle = 1.45;
    const scrollSpeed = 46;
    const samples = 110;

    // 1. 构建 SVG 根画布与左侧水平渐隐 linearGradient（确保波形尾部自然融入底色）
    const svg = U.createRootSvg(container, '04 CONNECTING Loader');
    const defs = U.createEl('defs', {}, svg);
    const gradId = U.nextUid('ecg-fade');
    const grad = U.createEl('linearGradient', {
      id: gradId,
      gradientUnits: 'userSpaceOnUse',
      x1: xStart,
      y1: baseY,
      x2: xEnd,
      y2: baseY,
    }, defs);
    U.createEl('stop', { offset: '0%', 'stop-color': TOKENS.ink, 'stop-opacity': '0' }, grad);
    U.createEl('stop', { offset: '34%', 'stop-color': TOKENS.ink, 'stop-opacity': '1' }, grad);
    U.createEl('stop', { offset: '100%', 'stop-color': TOKENS.ink, 'stop-opacity': '1' }, grad);

    const wavePath = U.createEl('path', {
      stroke: `url(#${gradId})`,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const dot = U.createAccentDot(svg);

    /**
     * 采样标准心电图 P-QRS-T 波形在指定相位上的垂直偏移量（向上为负）。
     *
     * @param {number} timeSec - 波形发射时刻（秒）
     * @returns {number} Y 轴像素偏移
     */
    function sampleEcgOffset(timeSec) {
      const p = U.mod(timeSec / cycle, 1);
      // 叠加高斯脉冲构成干净锐利的 P、Q、R、S、T 波段
      const pWave = -2.4 * Math.exp(-Math.pow((p - 0.14) / 0.028, 2));
      const qDip = 4.6 * Math.exp(-Math.pow((p - 0.215) / 0.011, 2));
      const rPeak = -21.5 * Math.exp(-Math.pow((p - 0.242) / 0.012, 2));
      const sDip = 10.5 * Math.exp(-Math.pow((p - 0.272) / 0.012, 2));
      const tWave = -3.8 * Math.exp(-Math.pow((p - 0.355) / 0.032, 2));
      return pWave + qDip + rPeak + sDip + tWave;
    }

    /**
     * 根据累计时间渲染心电脉冲帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 从左至右采样示波器折线，右端实时生成最新脉冲并向左平移
      const pts = [];
      for (let i = 0; i <= samples; i += 1) {
        const x = U.lerp(xStart, xEnd, i / samples);
        const lagTime = (xEnd - x) / scrollSpeed;
        const y = baseY + sampleEcgOffset(elapsed - lagTime);
        pts.push({ x, y });
      }
      wavePath.setAttribute('d', U.pointsToPath(pts, false));

      // 3. 朱橘探针点紧贴最右端波形发射口，随心跳脉冲同步轻跃
      const tipY = baseY + sampleEcgOffset(elapsed);
      U.setAttrs(dot, {
        cx: xEnd.toFixed(2),
        cy: tipY.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'connecting',
    index: '04',
    label: 'CONNECTING',
    titleZh: '脉冲连接',
    summary: '右侧朱橘探针周期性激发锐利 ECG 心电脉冲并向左滑移，波形左侧通过平滑梯度渐隐收尾。',
    cycleSeconds: 1.45,
    create,
  });
}(window));
