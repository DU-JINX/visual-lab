/**
 * Loader 09 (R2C3) — SQUARE PERIMETER（方框巡边彗星）
 * 微弱正方形暗轨上，发光圆球沿四条直角边匀速追逐，拐角处拉出利落的 L 形渐变光尾。
 */
(function registerLoader09(globalScope) {
  'use strict';

  /**
   * 创建 09 SQUARE PERIMETER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const half = 19.5;
    const cycle = 2.7;
    const trailSteps = 16;
    const corners = [
      { x: 60 - half, y: 60 - half },
      { x: 60 + half, y: 60 - half },
      { x: 60 + half, y: 60 + half },
      { x: 60 - half, y: 60 + half },
    ];

    // 1. 初始化方形暗色导轨与巡边彗星
    const svg = U.createRootSvg(container, '09 SQUARE PERIMETER');
    const trackRect = U.createEl('rect', {
      x: 60 - half,
      y: 60 - half,
      width: half * 2,
      height: half * 2,
      rx: 1.5,
      'stroke-width': 1.15,
    }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 按归一化周长进度 [0, 1) 求正方形边上的精确坐标。
     *
     * @param {number} progress - 周长归一化进度
     * @returns {{x: number, y: number}} 边线坐标
     */
    function perimeterPoint(progress) {
      const p = U.mod(progress, 1) * 4;
      const edgeIdx = Math.floor(p);
      const t = p - edgeIdx;
      const a = corners[edgeIdx];
      const b = corners[(edgeIdx + 1) % 4];
      return {
        x: U.lerp(a.x, b.x, t),
        y: U.lerp(a.y, b.y, t),
      };
    }

    /**
     * 渲染单帧方框导轨与直角转折彗尾。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const baseProg = elapsed / cycle + 0.72;

      // 2. 沿正方形周长逆向采样，天然贴合 90° 折角形成 L 形拖尾
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(perimeterPoint(baseProg - i * 0.017));
      }

      // 3. 更新导轨与彗星绘制
      U.setAttrs(trackRect, { stroke: P.track, 'stroke-opacity': '0.68' });
      U.renderComet(comet, pts, P, { headRadius: 2.75, headWidth: 3.35, tailWidth: 0.5 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'square-perimeter',
    index: '09',
    row: 2,
    col: 3,
    label: 'SQUARE PERIMETER',
    titleZh: '方框巡边彗星',
    category: 'cosmos',
    summary: '发光微球贴合极细正方形边框循环巡航，掠过四角时折出干净利落的直角珊瑚余晖。',
    cycleSeconds: 2.7,
    create,
  });
}(window));
