/**
 * Loader 32 (R6C2) — POLYGON PENTAGON（五边流变星盒）
 * 以五边形与倾斜方框为主调的多边形连续形变，内腔微粒贴近内壁优雅公转。
 */
(function registerLoader32(globalScope) {
  'use strict';

  /**
   * 创建 32 POLYGON PENTAGON 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const keyframes = [5, 4, 6, 4, 3];
    const cycle = 7.0;

    // 1. 初始化多边形光晕、主描边与内环微粒
    const svg = U.createRootSvg(container, '32 POLYGON PENTAGON');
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
     * 渲染单帧多边形过渡与内粒环绕。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 计算当前关键帧过渡边数
      const pos = U.mod(elapsed / cycle + 0.06, 1) * keyframes.length;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const holdFrac = U.clamp((frac - 0.18) / 0.64, 0, 1);
      const sides = U.lerp(keyframes[idx], keyframes[(idx + 1) % keyframes.length], U.easeInOutCubic(holdFrac));
      const morphPulse = Math.sin(holdFrac * Math.PI);

      // 3. 采样闭合顶点并更新内腔微粒
      const rot = (elapsed / cycle) * Math.PI * 2 - 0.32;
      const d = U.pointsToPath(U.sampleMorphPolygon(sides, 22.0, rot, 60, 60, 72), true);

      U.setAttrs(polyGlow, {
        d,
        stroke: P.accent,
        'stroke-opacity': (morphPulse * P.glowAlpha * 0.9).toFixed(3),
      });
      U.setAttrs(polyPath, {
        d,
        stroke: U.lerpColor(P.ink, P.accent, morphPulse * 0.88),
      });

      const dotAng = rot * 1.6 - 0.9;
      const dotR = 6.5 + 2.4 * Math.sin(elapsed * 1.9);
      U.renderGlowDot(
        innerDot,
        60 + dotR * Math.cos(dotAng),
        60 + dotR * Math.sin(dotAng),
        1.9 + 0.4 * morphPulse,
        U.lerpColor(P.ink, P.accentHot, 0.55 + 0.45 * morphPulse),
        P.accent,
        P.glowAlpha * 0.85,
        0.95
      );
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'polygon-pentagon',
    index: '32',
    row: 6,
    col: 2,
    label: 'POLYGON PENTAGON',
    titleZh: '五边流变星盒',
    category: 'polyhedra',
    summary: '在五边形、倾斜正方与六边形之间从容切换，每次棱数蜕变均伴随珊瑚色温轻盈涌动。',
    cycleSeconds: 7.0,
    create,
  });
}(window));
