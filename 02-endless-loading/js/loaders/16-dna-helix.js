/**
 * Loader 16 (R3C4) — DNA HELIX（双螺旋粒子链）
 * 象牙白与珊瑚橙两条反相正弦粒子束在三维空间交缠拧转，远近景深自动缩放微球半径。
 */
(function registerLoader16(globalScope) {
  'use strict';

  /**
   * 创建 16 DNA HELIX 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const pairs = 9;
    const cycle = 2.5;

    // 1. 预创建 18 颗圆球池，渲染时按 Z 深度排序赋值以确保前后遮挡准确
    const svg = U.createRootSvg(container, '16 DNA HELIX');
    const pool = [];
    for (let i = 0; i < pairs * 2; i += 1) {
      pool.push(U.createEl('circle', { r: 2.0 }, svg));
    }

    /**
     * 渲染单帧双螺旋粒子三维缠绕。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;
      const items = [];

      // 2. 计算每一列上反相双链的 Y 振幅与 Z 景深
      for (let i = 0; i < pairs; i += 1) {
        const u = i / (pairs - 1);
        const x = U.lerp(38, 82, u);
        const theta = u * Math.PI * 2.15 - w;
        const amp = 11.5 * Math.sin(Math.PI * (0.12 + 0.76 * u));

        items.push({
          x,
          y: 60 + amp * Math.sin(theta),
          z: Math.cos(theta),
          strand: 0,
        });
        items.push({
          x,
          y: 60 - amp * Math.sin(theta),
          z: -Math.cos(theta),
          strand: 1,
        });
      }

      // 3. 从远到近排序并设置粒子尺寸、颜色与不透明度
      items.sort((a, b) => a.z - b.z);
      for (let i = 0; i < items.length; i += 1) {
        const pt = items[i];
        const depth = (pt.z + 1) * 0.5;
        const color = pt.strand === 0
          ? U.lerpColor(P.inkSoft, P.ink, depth)
          : U.lerpColor(P.accentDeep, P.accentHot, depth);

        U.setAttrs(pool[i], {
          cx: pt.x.toFixed(2),
          cy: pt.y.toFixed(2),
          r: U.lerp(1.2, 2.55, depth).toFixed(2),
          fill: color,
          'fill-opacity': U.lerp(0.38, 1.0, depth).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'dna-helix',
    index: '16',
    row: 3,
    col: 4,
    label: 'DNA HELIX',
    titleZh: '双螺旋粒子链',
    category: 'waves',
    summary: '象牙白与珊瑚蜜桃双股粒子束做三维反相螺旋推进，随景深前后穿插自然缩放明暗。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
