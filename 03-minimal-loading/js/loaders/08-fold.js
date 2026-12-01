/**
 * Loader 08 — FOLD（刚体折纸连杆手风琴）
 * 6 段等长刚性连杆（WWW 三谷折线）遵循缩放仪运动学约束横向收拢与舒展，收紧时高度自然微升。
 */
(function registerFoldLoader(globalScope) {
  'use strict';

  /**
   * 创建 08 FOLD 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const segments = 6;
    const rodLength = 32.5;
    const cycle = 2.1;

    // 1. 初始化单条高精折线路径节点
    const svg = U.createRootSvg(container, '08 FOLD Loader');
    const foldPath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': 2.15,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    /**
     * 根据累计时间求解刚性连杆顶点坐标并更新折线。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 横向单步跨度 dx 在展开（9.3）与紧缩（1.4）间正弦呼吸，纵向跨度由刚体杆长守恒决定
      const breath = 0.5 + 0.5 * Math.cos((Math.PI * 2 * elapsed) / cycle);
      const eased = U.easeInOutCubic(breath);
      const stepX = U.lerp(1.4, 9.3, eased);
      const fullHeight = Math.sqrt(Math.max(1, rodLength * rodLength - stepX * stepX));
      const halfY = fullHeight / 2;

      // 3. 生成 7 个交替上下折点（顶-底-顶-底-顶-底-顶）
      const startX = cx - (segments * stepX) / 2;
      const pts = [];
      for (let i = 0; i <= segments; i += 1) {
        pts.push({
          x: startX + i * stepX,
          y: i % 2 === 0 ? cy - halfY : cy + halfY,
        });
      }

      foldPath.setAttribute('d', U.pointsToPath(pts, false));
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'fold',
    index: '08',
    label: 'FOLD',
    titleZh: '刚体折纸手风琴',
    summary: '遵循刚性连杆长度守恒（L² = dx² + dy²）的六段折纸结构，横向折叠收拢时纵向峰谷随之微微拔高，极具机械弹性。',
    cycleSeconds: 2.1,
    create,
  });
}(window));
