/**
 * Loader 43 (R8C1) — HYPERBOLOID PINCH（单叶双曲沙漏 · 甲）
 * 8 根直母线连接上下圆环对应点，随上下环反向扭转在竖直笼柱与收腰 X 沙漏之间连续变换。
 */
(function registerLoader43(globalScope) {
  'use strict';

  /**
   * 创建 43 HYPERBOLOID PINCH 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const strandCount = 8;
    const radius = 12.5;
    const halfH = 17.5;
    const cycle = 3.2;

    // 1. 预创建 8 根直纹曲面母线池
    const svg = U.createRootSvg(container, '43 HYPERBOLOID PINCH');
    const lines = [];
    for (let i = 0; i < strandCount; i += 1) {
      lines.push(U.createEl('line', { 'stroke-linecap': 'round' }, svg));
    }

    /**
     * 渲染单帧单叶双曲面扭转收腰与珊瑚橙腰线发光。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 扭转角在近平行柱体与深收腰 X 沙漏之间往复振荡
      const twist = 0.22 + 2.38 * (0.5 + 0.5 * Math.cos(w));
      const pinchIntensity = U.clamp((twist - 0.5) / 2.1, 0, 1);
      const baseRot = elapsed * 0.45;

      const strands = [];
      for (let i = 0; i < strandCount; i += 1) {
        const baseA = baseRot + (i / strandCount) * Math.PI * 2;
        const topPt = U.project3D(
          radius * Math.cos(baseA - twist * 0.5),
          -halfH,
          radius * Math.sin(baseA - twist * 0.5),
          0.24,
          0,
          0,
          185,
          60,
          60
        );
        const botPt = U.project3D(
          radius * Math.cos(baseA + twist * 0.5),
          halfH,
          radius * Math.sin(baseA + twist * 0.5),
          0.24,
          0,
          0,
          185,
          60,
          60
        );
        strands.push({
          topPt,
          botPt,
          zAvg: (topPt.z + botPt.z) * 0.5,
        });
      }

      // 3. 按景深由后向前绘制母线，收腰越紧珊瑚色越浓郁
      strands.sort((a, b) => a.zAvg - b.zAvg);
      for (let i = 0; i < strandCount; i += 1) {
        const s = strands[i];
        const depth = U.clamp((s.zAvg + radius) / (radius * 2), 0, 1);
        const frontColor = U.lerpColor(P.ink, P.accentHot, pinchIntensity * 0.85);
        const backColor = U.lerpColor(P.inkSoft, P.accentDeep, pinchIntensity * 0.65);

        U.setAttrs(lines[i], {
          x1: s.topPt.x.toFixed(2),
          y1: s.topPt.y.toFixed(2),
          x2: s.botPt.x.toFixed(2),
          y2: s.botPt.y.toFixed(2),
          stroke: U.lerpColor(backColor, frontColor, depth),
          'stroke-width': U.lerp(1.05, 1.65, depth).toFixed(2),
          'stroke-opacity': U.lerp(0.45, 0.96, depth).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'hyperboloid-pinch',
    index: '43',
    row: 8,
    col: 1,
    label: 'HYPERBOLOID I',
    titleZh: '直纹双曲沙漏 · 甲',
    category: 'polyhedra',
    summary: '八根纯直线连接上下反向拧转的圆环，纯靠直线交错即勾勒出优雅弯曲的珊瑚收腰沙漏曲面。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
