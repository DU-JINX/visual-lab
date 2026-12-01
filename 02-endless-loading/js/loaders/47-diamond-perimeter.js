/**
 * Loader 47 (R8C5) — DIAMOND PERIMETER（菱框折角彗星）
 * 45° 斜置的极细菱形导轨上，发光微球沿四条斜边追逐，掠过底角与侧角时折出锐利 V 形珊瑚尾迹。
 */
(function registerLoader47(globalScope) {
  'use strict';

  /**
   * 创建 47 DIAMOND PERIMETER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const span = 23.5;
    const cycle = 2.75;
    const trailSteps = 16;
    const vertices = [
      { x: 60, y: 60 - span },
      { x: 60 + span, y: 60 },
      { x: 60, y: 60 + span },
      { x: 60 - span, y: 60 },
    ];

    // 1. 初始化 45° 菱形暗轨与折角彗星
    const svg = U.createRootSvg(container, '47 DIAMOND PERIMETER');
    const trackPath = U.createEl('path', {
      d: U.pointsToPath(vertices, true),
      'stroke-width': 1.15,
      'stroke-linejoin': 'round',
    }, svg);
    const comet = U.createComet(svg, trailSteps);

    /**
     * 按归一化周长参数求菱形边点坐标。
     *
     * @param {number} progress - 归一化周长进度
     * @returns {{x: number, y: number}} 边点坐标
     */
    function diamondPoint(progress) {
      const p = U.mod(progress, 1) * 4;
      const edgeIdx = Math.floor(p);
      const t = p - edgeIdx;
      const a = vertices[edgeIdx];
      const b = vertices[(edgeIdx + 1) % 4];
      return {
        x: U.lerp(a.x, b.x, t),
        y: U.lerp(a.y, b.y, t),
      };
    }

    /**
     * 渲染单帧菱形巡边彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const baseProg = elapsed / cycle + 0.56;

      // 2. 逆向采样菱形四斜边轨迹点，自动生成 V 形折角拖尾
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(diamondPoint(baseProg - i * 0.017));
      }

      // 3. 更新菱形暗轨与彗星光尾
      U.setAttrs(trackPath, { stroke: P.track, 'stroke-opacity': '0.66' });
      U.renderComet(comet, pts, P, { headRadius: 2.8, headWidth: 3.45, tailWidth: 0.5 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'diamond-perimeter',
    index: '47',
    row: 8,
    col: 5,
    label: 'DIAMOND PERIMETER',
    titleZh: '菱框折角彗星',
    category: 'cosmos',
    summary: '贴合 45° 斜置菱形外框循环疾驰的光球，在上下左右四处尖角折出凌厉的 V 字渐变尾光。',
    cycleSeconds: 2.75,
    create,
  });
}(window));
