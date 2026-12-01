/**
 * Loader 18 — DUAL（双轨反向圆弧）
 * 外圈碳黑圆弧顺时针旋转，内圈暖灰短弧按 -4:3 反向角速度逆时针疾旋，在圆周上周期性交汇对齐。
 */
(function registerDualLoader(globalScope) {
  'use strict';

  /**
   * 创建 18 DUAL 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const outerRadius = 23.5;
    const innerRadius = 15.2;
    const cycle = 2.7;

    // 1. 初始化无底轨极简外弧与内弧
    const svg = U.createRootSvg(container, '18 DUAL Loader');
    const outerArc = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': 2.25,
      'stroke-linecap': 'round',
    }, svg);

    const innerArc = U.createEl('path', {
      stroke: TOKENS.inkMuted,
      'stroke-width': 2.0,
      'stroke-linecap': 'round',
    }, svg);

    /**
     * 根据累计时间更新内外双弧的反向旋转角与微幅呼吸弧长。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 外圈每周期顺时针转 +3 圈，内圈逆时针转 -4 圈，每旋转约 51.4° 产生一次同向对称交会
      const p = elapsed / cycle;
      const outerCenter = Math.PI * 2 * (3 * p) + 0.35;
      const innerCenter = -Math.PI * 2 * (4 * p) - 0.35;

      const outerSpan = 2.02 + 0.22 * Math.sin(Math.PI * 2 * p * 2);
      const innerSpan = 1.42 + 0.16 * Math.cos(Math.PI * 2 * p * 2);

      // 3. 绘制内外反向圆弧路径
      outerArc.setAttribute(
        'd',
        U.describeArc(cx, cy, outerRadius, outerCenter - outerSpan / 2, outerCenter + outerSpan / 2)
      );
      innerArc.setAttribute(
        'd',
        U.describeArc(cx, cy, innerRadius, innerCenter - innerSpan / 2, innerCenter + innerSpan / 2)
      );
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'dual',
    index: '18',
    label: 'DUAL',
    titleZh: '双轨反向圆弧',
    summary: '摒弃背景底环，仅保留外圈碳黑长弧与内圈中灰短弧按 3:-4 反向角速度差速对旋，在动静对比中呈现纯粹极简平衡。',
    cycleSeconds: 2.7,
    create,
  });
}(window));
