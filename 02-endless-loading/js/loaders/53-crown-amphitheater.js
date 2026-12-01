/**
 * Loader 53 (R9C5) — CROWN AMPHITHEATER（皇冠扇阵脉冲）
 * 6 束向两侧对称微张的放射粒子列（6×4 共 24 颗微珠），如环形剧场阶梯般对称起伏呼吸。
 */
(function registerLoader53(globalScope) {
  'use strict';

  /**
   * 创建 53 CROWN AMPHITHEATER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cols = 6;
    const rows = 4;
    const cycle = 2.6;

    // 1. 预创建 6×4 对称皇冠扇阵圆点
    const svg = U.createRootSvg(container, '53 CROWN AMPHITHEATER');
    const dots = [];
    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows; r += 1) {
        dots.push({ c, r, el: U.createEl('circle', { r: 1.5 }, svg) });
      }
    }

    /**
     * 渲染单帧对称皇冠扇阵开合与径向珊瑚波。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;
      const fanSpread = U.lerp(0.24, 0.44, 0.5 + 0.5 * Math.sin(w));

      // 2. 以底部微弧为中心左右对称向外展开，径向波从底层向冠顶涌动
      for (let k = 0; k < dots.length; k += 1) {
        const { c, r, el } = dots[k];
        const symNorm = (c - (cols - 1) / 2) / ((cols - 1) / 2);
        const v = (r + 1) / rows;

        const wave = 0.5 + 0.5 * Math.cos(w - r * 0.72 + Math.abs(symNorm) * 0.8);
        const baseX = 60 + symNorm * 11.5;
        const baseY = 72 + 1.8 * (1 - symNorm * symNorm);
        const tilt = symNorm * fanSpread;
        const reach = (r * 5.6 + 3.2) * U.lerp(0.82, 1.12, wave);

        const x = baseX + reach * Math.sin(tilt);
        const y = baseY - reach * Math.cos(tilt);
        const dotR = U.lerp(1.15, 2.2, 0.35 * v + 0.65 * wave);
        const warm = U.clamp(Math.abs(symNorm) * 0.45 + wave * 0.55, 0, 1);

        U.setAttrs(el, {
          cx: x.toFixed(2),
          cy: y.toFixed(2),
          r: dotR.toFixed(2),
          fill: U.lerpColor(P.ink, P.accentHot, warm * 0.88),
          'fill-opacity': U.lerp(0.45, 1.0, wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'crown-amphitheater',
    index: '53',
    row: 9,
    col: 5,
    label: 'CROWN AMPHITHEATER',
    titleZh: '皇冠扇阵脉冲',
    category: 'waves',
    summary: '六列向左右对称微倾的二十四颗微珠如皇冠羽翼，随中轴径向波浪做呼吸式开合。',
    cycleSeconds: 2.6,
    create,
  });
}(window));
