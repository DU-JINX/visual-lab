/**
 * Loader 46 (R8C4) — HYPERBOLOID II（直纹双曲笼柱 · 乙）
 * 与第 43 格保持 180° 反相开合的单叶双曲面：当左侧收紧成珊瑚沙漏时，本格恰好舒展为竖直晶笼。
 */
(function registerLoader46(globalScope) {
  'use strict';

  /**
   * 创建 46 HYPERBOLOID II 动效实例。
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

    // 1. 预创建 8 根直母线
    const svg = U.createRootSvg(container, '46 HYPERBOLOID II');
    const lines = [];
    for (let i = 0; i < strandCount; i += 1) {
      lines.push(U.createEl('line', { 'stroke-linecap': 'round' }, svg));
    }

    /**
     * 渲染单帧反相扭转双曲面母线。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + Math.PI;

      // 2. 计算上下圆环反向拧转角与收腰强度
      const twist = 0.22 + 2.38 * (0.5 + 0.5 * Math.cos(w));
      const pinchIntensity = U.clamp((twist - 0.5) / 2.1, 0, 1);
      const baseRot = -elapsed * 0.45;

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

      // 3. 按前后景深绘制母线与珊瑚收腰光晕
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
    id: 'hyperboloid-open',
    index: '46',
    row: 8,
    col: 4,
    label: 'HYPERBOLOID II',
    titleZh: '直纹双曲笼柱 · 乙',
    category: 'polyhedra',
    summary: '与第 43 格呈精确半周期反相呼吸的直纹曲面，在开阔直立圆柱笼与紧束沙漏间交替变奏。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
