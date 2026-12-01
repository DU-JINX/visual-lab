/**
 * Loader 03 — BUFFERING（弹性缓冲）
 * 顶部水平锚杆下悬挂纵向黑色锯齿弹簧，底部朱橘重锤做周期性压缩回弹简谐振荡。
 */
(function registerBufferingLoader(globalScope) {
  'use strict';

  /**
   * 创建 03 BUFFERING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const topY = 32;
    const anchorHalfW = 10.5;
    const cycle = 1.6;

    // 1. 构建固定顶杆、动态锯齿弹簧折线与底部悬吊橘点
    const svg = U.createRootSvg(container, '03 BUFFERING Loader');
    U.createEl('line', {
      x1: cx - anchorHalfW,
      y1: topY,
      x2: cx + anchorHalfW,
      y2: topY,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const springPath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const dot = U.createAccentDot(svg);

    /**
     * 根据累计时间渲染弹簧伸缩帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 用带轻度二次谐波的弹性曲线模拟蓄力压缩与回弹拉伸质感
      const u = U.mod(elapsed / cycle, 1);
      const wave = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
      const springStretch = U.clamp(wave + 0.08 * Math.sin(u * Math.PI * 4), 0, 1);

      const springHeight = U.lerp(22, 44, springStretch);
      const coilHalfW = U.lerp(10.8, 9.2, springStretch);

      // 3. 生成与原视频一致的 5 段锯齿折线（右上锚点起步，左右交替，收束于底部中心）
      const pts = [
        { x: cx + coilHalfW * 0.85, y: topY },
        { x: cx - coilHalfW, y: topY + springHeight * 0.22 },
        { x: cx + coilHalfW, y: topY + springHeight * 0.44 },
        { x: cx - coilHalfW, y: topY + springHeight * 0.66 },
        { x: cx + coilHalfW * 0.92, y: topY + springHeight * 0.84 },
        { x: cx, y: topY + springHeight },
      ];

      springPath.setAttribute('d', U.pointsToPath(pts, false));
      U.setAttrs(dot, {
        cx: cx.toFixed(2),
        cy: (topY + springHeight + 3.2).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'buffering',
    index: '03',
    label: 'BUFFERING',
    titleZh: '弹性缓冲',
    summary: '固定顶杆下方的黑色锯齿弹簧随底部橘色重锤上下伸缩，压缩时线圈微微外扩，模拟真实机械弹簧张力。',
    cycleSeconds: 1.6,
    create,
  });
}(window));
