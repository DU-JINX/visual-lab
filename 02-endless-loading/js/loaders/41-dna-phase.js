/**
 * Loader 41 (R7C5) — DNA PHASE（错相双螺旋束）
 * 与第 16、28 格形成三分之一周期行波级联的双股三维粒子链，展现跨行连贯螺旋律动。
 */
(function registerLoader41(globalScope) {
  'use strict';

  /**
   * 创建 41 DNA PHASE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const pairs = 9;
    const cycle = 2.5;

    // 1. 预创建 18 颗圆珠池
    const svg = U.createRootSvg(container, '41 DNA PHASE');
    const pool = [];
    for (let i = 0; i < pairs * 2; i += 1) {
      pool.push(U.createEl('circle', { r: 2.0 }, svg));
    }

    /**
     * 渲染单帧错相双螺旋三维粒子。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 3.8;
      const items = [];

      // 2. 计算双股正弦振幅与 Z 轴前后深度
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

      // 3. 排序绘制远近层次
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
    id: 'dna-phase',
    index: '41',
    row: 7,
    col: 5,
    label: 'DNA PHASE',
    titleZh: '错相双螺旋束',
    category: 'waves',
    summary: '以三分之一周期差承接上方两处双螺旋波峰，九组象牙与珊瑚微珠交织拧转。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
