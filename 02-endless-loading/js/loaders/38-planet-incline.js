/**
 * Loader 38 (R7C2) — PLANET INCLINE（正倾角双卫主星）
 * 中心实心白球配 +24° 右倾椭圆轨道，珊瑚主卫星与高轨微星做真三维前后遮挡公转。
 */
(function registerLoader38(globalScope) {
  'use strict';

  /**
   * 创建 38 PLANET INCLINE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cx = 60;
    const cy = 60;
    const orbitRx = 24.0;
    const tiltRad = 0.42;
    const pitchRad = 1.2;
    const cycle = 2.9;

    // 1. 按前后遮挡层级构建后景卫星、椭圆环、主星与前景卫星
    const svg = U.createRootSvg(container, '38 PLANET INCLINE');
    const backMoon = U.createGlowDot(svg, 2.5);
    const backMini = U.createEl('circle', { r: 1.5 }, svg);

    const orbitRing = U.createEl('ellipse', {
      cx,
      cy,
      rx: orbitRx,
      ry: (orbitRx * Math.cos(pitchRad)).toFixed(2),
      transform: `rotate(${((tiltRad * 180) / Math.PI).toFixed(1)} ${cx} ${cy})`,
      'stroke-width': 1.25,
    }, svg);

    const planetHalo = U.createEl('circle', { cx, cy, r: 10.2 }, svg);
    const planetCore = U.createEl('circle', { cx, cy, r: 6.8 }, svg);
    const frontMoon = U.createGlowDot(svg, 2.5);
    const frontMini = U.createEl('circle', { r: 1.5 }, svg);

    /**
     * 渲染单帧正倾角行星系统与前后遮挡。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const a1 = -(elapsed / cycle) * Math.PI * 2 + 1.5;
      const p1 = U.project3D(
        orbitRx * Math.cos(a1),
        0,
        orbitRx * Math.sin(a1),
        pitchRad,
        0,
        tiltRad,
        190,
        cx,
        cy
      );

      const a2 = (elapsed / (cycle * 1.4)) * Math.PI * 2 + 0.8;
      const p2 = U.project3D(
        19.0 * Math.cos(a2),
        0,
        19.0 * Math.sin(a2),
        0.95,
        0,
        -0.75,
        190,
        cx,
        cy
      );

      // 2. 更新主星与轨道描边
      U.setAttrs(orbitRing, { stroke: P.track, 'stroke-opacity': '0.95' });
      U.setAttrs(planetHalo, { fill: P.ink, 'fill-opacity': (P.glowAlpha * 0.42).toFixed(3) });
      U.setAttrs(planetCore, { fill: P.ink });

      // 3. 切换前后景卫星图层显隐
      const r1 = U.lerp(1.9, 3.05, U.clamp((p1.z + orbitRx) / (orbitRx * 2), 0, 1));
      const front1 = p1.z >= 0;
      U.renderGlowDot(frontMoon, p1.x, p1.y, r1, P.accentHot, P.accent, P.glowAlpha, front1 ? 1 : 0);
      U.renderGlowDot(backMoon, p1.x, p1.y, r1, P.accent, P.accent, P.glowAlpha * 0.6, front1 ? 0 : 0.72);

      const front2 = p2.z >= 0;
      const r2 = U.lerp(1.2, 1.9, U.clamp((p2.z + 19) / 38, 0, 1));
      U.setAttrs(frontMini, {
        cx: p2.x.toFixed(2),
        cy: p2.y.toFixed(2),
        r: r2.toFixed(2),
        fill: P.ink,
        'fill-opacity': front2 ? '0.92' : '0',
      });
      U.setAttrs(backMini, {
        cx: p2.x.toFixed(2),
        cy: p2.y.toFixed(2),
        r: r2.toFixed(2),
        fill: P.inkSoft,
        'fill-opacity': front2 ? '0' : '0.52',
      });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'planet-incline',
    index: '38',
    row: 7,
    col: 2,
    label: 'PLANET INCLINE',
    titleZh: '正倾角双卫主星',
    category: 'cosmos',
    summary: '采用 +24° 对称倾角轨道与反向公转周期的行星双卫系统，与首行第 02 格遥相呼应。',
    cycleSeconds: 2.9,
    create,
  });
}(window));
