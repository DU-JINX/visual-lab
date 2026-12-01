/**
 * Loader 28 (R5C4) — DNA COUNTER（逆旋双螺旋链）
 * 与第 16 格反旋错相的双股三维粒子链，象牙白与珊瑚橙微珠在水平交织中交替浮上前景。
 */
(function registerLoader28(globalScope) {
  'use strict';

  /**
   * 创建 28 DNA COUNTER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const pairs = 9;
    const cycle = 2.5;

    // 1. 预分配 18 颗深度排序圆珠元素
    const svg = U.createRootSvg(container, '28 DNA COUNTER');
    const pool = [];
    for (let i = 0; i < pairs * 2; i += 1) {
      pool.push(U.createEl('circle', { r: 2.0 }, svg));
    }

    /**
     * 渲染单帧逆旋双螺旋粒子束。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 1.85;
      const items = [];

      // 2. 计算双股粒子三维坐标（与 16 号相反手性）
      for (let i = 0; i < pairs; i += 1) {
        const u = i / (pairs - 1);
        const x = U.lerp(38, 82, u);
        const theta = u * Math.PI * 2.15 + w;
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

      // 3. 按景深排序并渲染半径及色温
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
    id: 'dna-counter',
    index: '28',
    row: 5,
    col: 4,
    label: 'DNA COUNTER',
    titleZh: '逆旋双螺旋链',
    category: 'waves',
    summary: '采用反向手性与错拍相位的三维双股粒子螺旋，与纵向相邻的双螺旋形成行波共振。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
