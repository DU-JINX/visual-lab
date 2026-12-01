/**
 * Loader 33 (R6C3) — DOT MATRIX WAVE（5×3 矩阵叠浪）
 * 5 列 × 3 行共 15 颗微珠组成规整水平阵列，随双曲波峰做层间呼吸聚散与上下律动。
 */
(function registerLoader33(globalScope) {
  'use strict';

  /**
   * 创建 33 DOT MATRIX WAVE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cols = 5;
    const rows = 3;
    const cycle = 2.4;

    // 1. 预创建 5×3 共 15 颗圆点元素
    const svg = U.createRootSvg(container, '33 DOT MATRIX WAVE');
    const cells = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        cells.push({ r, c, el: U.createEl('circle', { r: 1.7 }, svg) });
      }
    }

    /**
     * 渲染单帧 5×3 点阵层间呼吸与正弦波。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;
      const rowGap = U.lerp(6.8, 9.6, 0.5 + 0.5 * Math.sin(w));

      // 2. 更新每颗微珠的水平微摆、垂直波浪偏移与行间珊瑚渐变
      for (let i = 0; i < cells.length; i += 1) {
        const { r, c, el } = cells[i];
        const colNorm = c - (cols - 1) / 2;
        const rowNorm = r - (rows - 1) / 2;

        const wave = Math.sin(w - c * 0.65 + r * 0.55);
        const squeeze = 1 - 0.12 * r * (0.5 + 0.5 * Math.cos(w));
        const x = 60 + colNorm * 7.8 * squeeze;
        const y = 60 + rowNorm * rowGap + 2.6 * wave;

        const warm = U.clamp(r * 0.42 + (0.5 + 0.5 * wave) * 0.35, 0, 1);
        const dotR = U.lerp(1.25, 2.15, 0.5 + 0.5 * wave);

        U.setAttrs(el, {
          cx: x.toFixed(2),
          cy: y.toFixed(2),
          r: dotR.toFixed(2),
          fill: U.lerpColor(P.ink, P.accentHot, warm * 0.9),
          'fill-opacity': U.lerp(0.52, 1.0, 0.5 + 0.5 * wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'dot-matrix-wave',
    index: '33',
    row: 6,
    col: 3,
    label: 'DOT MATRIX WAVE',
    titleZh: '三层点阵叠浪',
    category: 'waves',
    summary: '五列三行共十五颗微珠沿水平与纵向耦合起伏，顶层清亮象牙白向底层温暖珊瑚色自然过渡。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
