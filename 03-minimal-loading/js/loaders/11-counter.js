/**
 * Loader 11 — COUNTER（缓动数字读数与极细进度线）
 * 等宽几何数字按三次缓动曲线由 0 递增至 100，联动下方极细水平进度线，满载驻留后柔和淡出归零。
 */
(function registerCounterLoader(globalScope) {
  'use strict';

  /**
   * 创建 11 COUNTER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const barY = 69;
    const barHalfWidth = 27;
    const barLeft = cx - barHalfWidth;
    const barWidth = barHalfWidth * 2;
    const cycle = 2.8;

    // 1. 初始化数值文本、底部浅银导轨与实黑进度线
    const svg = U.createRootSvg(container, '11 COUNTER Loader');
    const rootGroup = U.createEl('g', {}, svg);

    const numberEl = U.createEl('text', {
      x: cx,
      y: 56,
      'text-anchor': 'middle',
      'dominant-baseline': 'alphabetic',
      fill: TOKENS.ink,
      'font-family': '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif',
      'font-size': '16.5',
      'font-weight': '520',
      'font-variant-numeric': 'tabular-nums',
      'letter-spacing': '-0.02em',
    }, rootGroup);
    numberEl.textContent = '0';

    U.createEl('line', {
      x1: barLeft,
      y1: barY,
      x2: barLeft + barWidth,
      y2: barY,
      stroke: TOKENS.track,
      'stroke-width': 1.35,
      'stroke-linecap': 'round',
    }, rootGroup);

    const activeBar = U.createEl('line', {
      x1: barLeft,
      y1: barY,
      x2: barLeft,
      y2: barY,
      stroke: TOKENS.ink,
      'stroke-width': 1.5,
      'stroke-linecap': 'round',
    }, rootGroup);

    /**
     * 根据累计时间同步更新百分比读数、进度线长度与重置透明度。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 前 70% 缓动递增至 100，70%~84% 满值驻留，84%~93% 柔和淡出，93%~100% 归零淡入
      const p = U.mod(elapsed, cycle) / cycle;
      let progress = 0;
      let opacity = 1;

      if (p < 0.7) {
        progress = U.easeInOutCubic(p / 0.7);
        opacity = 1;
      } else if (p < 0.84) {
        progress = 1;
        opacity = 1;
      } else if (p < 0.93) {
        progress = 1;
        opacity = 1 - U.smoothstep((p - 0.84) / 0.09);
      } else {
        progress = 0;
        opacity = U.smoothstep((p - 0.93) / 0.07);
      }

      // 3. 更新数字文本与底部进度条终点坐标
      const displayVal = Math.round(progress * 100);
      numberEl.textContent = String(displayVal);
      activeBar.setAttribute('x2', (barLeft + barWidth * progress).toFixed(2));
      activeBar.setAttribute('opacity', progress <= 0.002 ? '0' : '1');
      rootGroup.setAttribute('opacity', opacity.toFixed(3));
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'counter',
    index: '11',
    label: 'COUNTER',
    titleZh: '缓动数字读数',
    summary: '瑞士排版风格的等宽数字计数器，配合底部 1.5px 极细基线同步按三次缓动由 0 推进至 100，满载后呼吸淡出重置。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
