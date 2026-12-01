/**
 * Loader 31 (R6C1) — SQUARE COUNTER（逆巡方框彗星）
 * 与第 09 格呈对角错相的正方形巡边彗星，沿四边高速掠过并在转角处留驻锐利珊瑚直角尾迹。
 */
(function registerLoader31(globalScope) {
  'use strict';

  /**
   * 创建 31 SQUARE COUNTER 动效实例。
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

    // 1. 初始化方形暗轨与巡边彗星
    const svg = U.createRootSvg(container, '31 SQUARE COUNTER');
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
     * 按周长归一化参数计算正方形边点坐标。
     *
     * @param {number} progress - 周长进度
     * @returns {{x: number, y: number}} 边点坐标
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
     * 渲染单帧对角错相方框巡边彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const baseProg = elapsed / cycle + 0.24;

      // 2. 采样正方形边缘折线轨迹
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(perimeterPoint(baseProg - i * 0.017));
      }

      // 3. 更新参考方框与彗星光尾
      U.setAttrs(trackRect, { stroke: P.track, 'stroke-opacity': '0.68' });
      U.renderComet(comet, pts, P, { headRadius: 2.75, headWidth: 3.35, tailWidth: 0.5 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'square-counter',
    index: '31',
    row: 6,
    col: 1,
    label: 'SQUARE COUNTER',
    titleZh: '对角方框彗星',
    category: 'cosmos',
    summary: '与第 09 格保持半周对角相位差的方形导轨彗星，直角折弯处拖曳出清晰双色余晖。',
    cycleSeconds: 2.7,
    create,
  });
}(window));
