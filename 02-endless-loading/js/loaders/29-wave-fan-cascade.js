/**
 * Loader 29 (R5C5) — WAVE FAN CASCADE（折扇粒子浪）
 * 6 列 × 4 层共 24 颗微珠呈斜向扇骨排布，随行波如微风拂过羽毛扇般摇曳起伏并流淌珊瑚渐变。
 */
(function registerLoader29(globalScope) {
  'use strict';

  /**
   * 创建 29 WAVE FAN CASCADE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cols = 6;
    const rows = 4;
    const cycle = 2.7;

    // 1. 预创建 6×4 点阵元素
    const svg = U.createRootSvg(container, '29 WAVE FAN CASCADE');
    const dots = [];
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        dots.push({ c, r, el: U.createEl('circle', { r: 1.5 }, svg) });
      }
    }

    /**
     * 渲染单帧扇骨摆角与层叠高度波。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 每列以底部微弧为根部，随相位差扇形倾斜并拉伸层距
      for (let k = 0; k < dots.length; k += 1) {
        const { c, r, el } = dots[k];
        const u = c / (cols - 1);
        const v = (r + 1) / rows;

        const wave = 0.5 + 0.5 * Math.sin(w - c * 0.62);
        const baseX = U.lerp(42, 78, u);
        const baseY = 72 - 2.5 * Math.sin(u * Math.PI);
        const tilt = U.lerp(-0.26, 0.32, u) + 0.16 * Math.cos(w - c * 0.5);
        const reach = v * U.lerp(6.5, 22.5, U.easeOutCubic(wave));

        const x = baseX + reach * Math.sin(tilt);
        const y = baseY - reach * Math.cos(tilt);
        const radius = U.lerp(0.95, 2.25, v * (0.45 + 0.55 * wave));
        const warm = U.clamp((1 - v) * 0.55 + wave * 0.45, 0, 1);

        U.setAttrs(el, {
          cx: x.toFixed(2),
          cy: y.toFixed(2),
          r: radius.toFixed(2),
          fill: U.lerpColor(P.ink, P.accentHot, warm * 0.85),
          'fill-opacity': U.lerp(0.35, 0.98, v * 0.55 + wave * 0.45).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'wave-fan-cascade',
    index: '29',
    row: 5,
    col: 5,
    label: 'WAVE FAN CASCADE',
    titleZh: '折扇粒子浪',
    category: 'waves',
    summary: '六束由细及粗的扇骨粒子列随水平波浪顺次昂首舒展，似风吹麦浪般轻盈摇曳。',
    cycleSeconds: 2.7,
    create,
  });
}(window));
