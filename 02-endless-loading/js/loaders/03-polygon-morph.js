/**
 * Loader 03 (R1C3) — POLYGON MORPH（多边形流变）
 * 正多边形轮廓在三、四、五、六边形之间连续增减边数并匀速旋转，内部悬浮微发光圆点。
 */
(function registerLoader03(globalScope) {
  'use strict';

  /**
   * 创建 03 POLYGON MORPH 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const keyframes = [3, 4, 5, 6, 5, 4];
    const cycle = 7.2;

    // 1. 初始化多边形外框与内部轨道微粒
    const svg = U.createRootSvg(container, '03 POLYGON MORPH');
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
     * 渲染单帧多边形边数插值与色彩脉冲。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 计算当前关键帧区间的连续边数与过渡脉冲强度
      const pos = U.mod(elapsed / cycle, 1) * keyframes.length;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = keyframes[idx];
      const s1 = keyframes[(idx + 1) % keyframes.length];
      const holdFrac = U.clamp((frac - 0.18) / 0.64, 0, 1);
      const sides = U.lerp(s0, s1, U.easeInOutCubic(holdFrac));
      const morphPulse = Math.sin(holdFrac * Math.PI);

      // 3. 采样多边形闭合顶点并驱动内部微圆点偏心漂移
      const rot = (elapsed / cycle) * Math.PI * 2 - Math.PI / 2;
      const pts = U.sampleMorphPolygon(sides, 22.5, rot, 60, 60, 72);
      const d = U.pointsToPath(pts, true);
      const strokeColor = U.lerpColor(P.ink, P.accent, morphPulse * 0.85);

      U.setAttrs(polyGlow, {
        d,
        stroke: P.accent,
        'stroke-opacity': (morphPulse * P.glowAlpha * 0.85).toFixed(3),
      });
      U.setAttrs(polyPath, { d, stroke: strokeColor });

      const dotAng = -rot * 1.5 + 0.6;
      const dotR = 6.8 + 2.2 * Math.sin(elapsed * 2.1);
      U.renderGlowDot(
        innerDot,
        60 + dotR * Math.cos(dotAng),
        60 + dotR * Math.sin(dotAng),
        1.95 + 0.45 * morphPulse,
        U.lerpColor(P.ink, P.accentHot, 0.55 + 0.45 * morphPulse),
        P.accent,
        P.glowAlpha * 0.9,
        0.95
      );
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'polygon-morph',
    index: '03',
    row: 1,
    col: 3,
    label: 'POLYGON MORPH',
    titleZh: '多边形流变',
    category: 'polyhedra',
    summary: '正多边形在三角形至六边形之间无缝生长与收拢，切换瞬间泛起珊瑚暖光，内嵌微粒反向巡游。',
    cycleSeconds: 7.2,
    create,
  });
}(window));
