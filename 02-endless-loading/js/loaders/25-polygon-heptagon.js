/**
 * Loader 25 (R5C1) — POLYGON HEPTAGON（七边流变晶格）
 * 正多边形在四、六、七、三角形之间跨阶平滑流变并逆向缓旋，内部悬浮珊瑚微光粒子。
 */
(function registerLoader25(globalScope) {
  'use strict';

  /**
   * 创建 25 POLYGON HEPTAGON 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const keyframes = [4, 6, 7, 5, 3];
    const cycle = 7.5;

    // 1. 初始化柔和外发光边、精细主描边与内腔巡游粒子
    const svg = U.createRootSvg(container, '25 POLYGON HEPTAGON');
    const polyGlow = U.createEl('path', {
      'stroke-width': 4.4,
      'stroke-linejoin': 'round',
    }, svg);
    const polyPath = U.createEl('path', {
      'stroke-width': 1.85,
      'stroke-linejoin': 'round',
    }, svg);
    const innerDot = U.createGlowDot(svg, 2.0);

    /**
     * 渲染单帧多边形流变与内粒偏心轨道。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 插值计算连续边数与珊瑚切换脉冲
      const pos = U.mod(elapsed / cycle + 0.14, 1) * keyframes.length;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const holdFrac = U.clamp((frac - 0.16) / 0.68, 0, 1);
      const sides = U.lerp(keyframes[idx], keyframes[(idx + 1) % keyframes.length], U.easeInOutCubic(holdFrac));
      const morphPulse = Math.sin(holdFrac * Math.PI);

      // 3. 采样闭合几何路径并更新内腔发光点
      const rot = -(elapsed / cycle) * Math.PI * 2 + 0.35;
      const d = U.pointsToPath(U.sampleMorphPolygon(sides, 22.5, rot, 60, 60, 72), true);

      U.setAttrs(polyGlow, {
        d,
        stroke: P.accent,
        'stroke-opacity': (morphPulse * P.glowAlpha * 0.9).toFixed(3),
      });
      U.setAttrs(polyPath, {
        d,
        stroke: U.lerpColor(P.ink, P.accent, morphPulse * 0.88),
      });

      const dotAng = -rot * 1.4 + 1.8;
      const dotR = 7.2 + 2.0 * Math.cos(elapsed * 2.3);
      U.renderGlowDot(
        innerDot,
        60 + dotR * Math.cos(dotAng),
        60 + dotR * Math.sin(dotAng),
        1.95 + 0.4 * morphPulse,
        U.lerpColor(P.ink, P.accentHot, 0.55 + 0.45 * morphPulse),
        P.accent,
        P.glowAlpha * 0.85,
        0.95
      );
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'polygon-heptagon',
    index: '25',
    row: 5,
    col: 1,
    label: 'POLYGON HEPTAGON',
    titleZh: '七边流变晶格',
    category: 'polyhedra',
    summary: '涵盖三角形至七边形的大跨度几何形态过渡，逆时针轻旋中闪烁温暖珊瑚色边光。',
    cycleSeconds: 7.5,
    create,
  });
}(window));
