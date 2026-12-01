/**
 * Loader 14 — SEARCHING（点阵网格寻路）
 * 4×4 浅灰点阵坐标网格上，黑色正交探针折线沿闭合哈密顿回路逐格转折检索，朱橘圆点作为探头领跑。
 */
(function registerSearchingLoader(globalScope) {
  'use strict';

  /**
   * 创建 14 SEARCHING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const spacing = 12.6;
    const stepSeconds = 0.28;
    const tailCells = 3.7;

    // 1. 定义覆盖 4×4 全部 16 个节点的闭合正交哈密顿回路（每步严格 90° 邻接，永不自交）
    const route = [
      [0, 0], [1, 0], [2, 0], [3, 0],
      [3, 1], [2, 1], [1, 1],
      [1, 2], [2, 2], [3, 2],
      [3, 3], [2, 3], [1, 3], [0, 3],
      [0, 2], [0, 1],
    ];
    const totalSteps = route.length;

    /**
     * 将网格整数坐标 (col, row) 映射为 SVG 画布坐标。
     *
     * @param {number} col - 列索引 [0..3]
     * @param {number} row - 行索引 [0..3]
     * @returns {{x: number, y: number}} 像素坐标
     */
    function gridToPoint(col, row) {
      return {
        x: cx + (col - 1.5) * spacing,
        y: cy + (row - 1.5) * spacing,
      };
    }

    /**
     * 按连续步进索引 s（可为小数）查询回路上的平滑正交坐标。
     *
     * @param {number} s - 连续路径步数
     * @returns {{x: number, y: number}} 当前坐标
     */
    function sampleRoute(s) {
      const wrapped = U.mod(s, totalSteps);
      const i0 = Math.floor(wrapped);
      const i1 = (i0 + 1) % totalSteps;
      const frac = wrapped - i0;
      const p0 = gridToPoint(route[i0][0], route[i0][1]);
      const p1 = gridToPoint(route[i1][0], route[i1][1]);
      return {
        x: U.lerp(p0.x, p1.x, frac),
        y: U.lerp(p0.y, p1.y, frac),
      };
    }

    // 2. 初始化 4×4 浅灰点阵背景、正交寻路黑线与朱橘探头
    const svg = U.createRootSvg(container, '14 SEARCHING Loader');
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const pt = gridToPoint(c, r);
        U.createEl('circle', {
          cx: pt.x.toFixed(2),
          cy: pt.y.toFixed(2),
          r: 1.15,
          fill: TOKENS.gridDot,
        }, svg);
      }
    }

    const snakePath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const dot = U.createAccentDot(svg);

    /**
     * 根据累计时间更新正交折线探针位置。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 3. 每步应用轻微启停缓动，呈现干脆利落的步进式网格扫描节奏
      const rawStep = elapsed / stepSeconds;
      const whole = Math.floor(rawStep);
      const frac = rawStep - whole;
      const headS = whole + (0.28 * frac + 0.72 * U.easeInOutCubic(frac));
      const tailS = headS - tailCells;

      // 4. 按顺序收集尾端插值点、中间全部整数拐点与首端插值点，保证 90° 拐角锐利不切角
      const pts = [sampleRoute(tailS)];
      const firstCorner = Math.ceil(tailS);
      const lastCorner = Math.floor(headS);
      for (let k = firstCorner; k <= lastCorner; k += 1) {
        const idx = U.mod(k, totalSteps);
        pts.push(gridToPoint(route[idx][0], route[idx][1]));
      }
      const headPt = sampleRoute(headS);
      pts.push(headPt);

      snakePath.setAttribute('d', U.pointsToPath(pts, false));
      U.setAttrs(dot, {
        cx: headPt.x.toFixed(2),
        cy: headPt.y.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'searching',
    index: '14',
    label: 'SEARCHING',
    titleZh: '网格检索',
    summary: '4×4 浅灰点阵坐标网格内，固定尾长的黑色正交探针携朱橘探头沿闭合哈密顿回路逐格转折检索。',
    cycleSeconds: 4.48,
    create,
  });
}(window));
