/**
 * Loader 54 (R9C6) — HYPERBOLOID III（直纹双曲沙漏 · 丙）
 * 矩阵右下收官之作：8 根直纹曲面母线以错拍相位拧转收束，在收腰交汇处点亮浓郁珊瑚橙光泽。
 */
(function registerLoader54(globalScope) {
  'use strict';

  /**
   * 创建 54 HYPERBOLOID III 动效实例。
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

    // 1. 预创建 8 根直纹母线元素
    const svg = U.createRootSvg(container, '54 HYPERBOLOID III');
    const lines = [];
    for (let i = 0; i < strandCount; i += 1) {
      lines.push(U.createEl('line', { 'stroke-linecap': 'round' }, svg));
    }

    /**
     * 渲染单帧右下收官单叶双曲面扭转。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 0.85;

      // 2. 计算上下圆环扭转角与收腰光晕权重
      const twist = 0.22 + 2.42 * (0.5 + 0.5 * Math.cos(w));
      const pinchIntensity = U.clamp((twist - 0.45) / 2.1, 0, 1);
      const baseRot = elapsed * 0.48 + 0.6;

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

      // 3. 按景深由远及近排序并赋珊瑚色温
      strands.sort((a, b) => a.zAvg - b.zAvg);
      for (let i = 0; i < strandCount; i += 1) {
        const s = strands[i];
        const depth = U.clamp((s.zAvg + radius) / (radius * 2), 0, 1);
        const frontColor = U.lerpColor(P.ink, P.accentHot, pinchIntensity * 0.9);
        const backColor = U.lerpColor(P.inkSoft, P.accentDeep, pinchIntensity * 0.68);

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
    id: 'hyperboloid-twist',
    index: '54',
    row: 9,
    col: 6,
    label: 'HYPERBOLOID III',
    titleZh: '直纹双曲沙漏 · 丙',
    category: 'polyhedra',
    summary: '镇守 6×9 矩阵第 54 格右下角的直纹双曲沙漏，与第 8 行双曲面构成三角接力共鸣。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
