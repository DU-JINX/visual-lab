/**
 * Loader 23 (R4C5) — VERTICAL RIBBON（竖向沙漏 8 字流光）
 * 修长竖向双环（8 字形）暗轨上，明亮流光丝带上下穿梭交汇，呈现丝绸般粗细渐变。
 */
(function registerLoader23(globalScope) {
  'use strict';

  /**
   * 创建 23 VERTICAL RIBBON 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.5;
    const trailSteps = 16;

    // 1. 构建竖向 8 字参考暗轨与丝带彗星
    const svg = U.createRootSvg(container, '23 VERTICAL RIBBON');
    const guide = U.createEl('path', { 'stroke-width': 1.05 }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 按参数角计算竖向双纽线坐标。
     *
     * @param {number} a - 参数角（弧度）
     * @returns {{x: number, y: number}} 坐标点
     */
    function figureEightAt(a) {
      return {
        x: 60 + 9.6 * Math.sin(a * 2),
        y: 60 + 21.5 * Math.sin(a),
      };
    }

    const guidePts = [];
    for (let i = 0; i < 64; i += 1) {
      guidePts.push(figureEightAt((i / 64) * Math.PI * 2));
    }
    const guideD = U.pointsToPath(guidePts, true);

    /**
     * 渲染单帧竖向 8 字流光彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const baseA = -(elapsed / cycle) * Math.PI * 2 + 1.15;

      // 2. 采样彗星尾部轨迹序列
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(figureEightAt(baseA - i * 0.055));
      }

      // 3. 更新幽灵暗轨与丝带彗尾
      U.setAttrs(guide, { d: guideD, stroke: P.track, 'stroke-opacity': '0.52' });
      U.renderComet(comet, pts, P, { headRadius: 2.75, headWidth: 4.2, tailWidth: 0.45 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'vertical-ribbon',
    index: '23',
    row: 4,
    col: 5,
    label: 'VERTICAL RIBBON',
    titleZh: '竖向 8 字流光',
    category: 'cosmos',
    summary: '窄幅竖向 8 字沙漏曲线中，炽白至珊瑚橙的宽头细尾流光上下往复穿引。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
