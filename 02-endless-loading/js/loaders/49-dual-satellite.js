/**
 * Loader 49 (R9C1) — DUAL SATELLITE（双卫星交汇主星）
 * 实心暖白主星坐镇左下视觉重心，珊瑚内卫与象牙外卫沿交叉倾角椭圆轨道前后穿插交汇。
 */
(function registerLoader49(globalScope) {
  'use strict';

  /**
   * 创建 49 DUAL SATELLITE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cx = 60;
    const cy = 60;
    const orbitRx = 23.5;
    const tiltRad = -0.58;
    const pitchRad = 1.15;
    const cycle = 2.7;

    // 1. 按前后遮挡顺序初始化图层
    const svg = U.createRootSvg(container, '49 DUAL SATELLITE');
    const backCoral = U.createGlowDot(svg, 2.6);
    const backIvory = U.createGlowDot(svg, 2.0);

    const orbitRing = U.createEl('ellipse', {
      cx,
      cy,
      rx: orbitRx,
      ry: (orbitRx * Math.cos(pitchRad)).toFixed(2),
      transform: `rotate(${((tiltRad * 180) / Math.PI).toFixed(1)} ${cx} ${cy})`,
      'stroke-width': 1.25,
    }, svg);

    const planetHalo = U.createEl('circle', { cx, cy, r: 10.4 }, svg);
    const planetCore = U.createEl('circle', { cx, cy, r: 6.9 }, svg);
    const frontCoral = U.createGlowDot(svg, 2.6);
    const frontIvory = U.createGlowDot(svg, 2.0);

    /**
     * 渲染单帧双卫星三维交叉环绕与前后遮挡。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const a1 = (elapsed / cycle) * Math.PI * 2 + 2.9;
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

      const a2 = -(elapsed / (cycle * 1.25)) * Math.PI * 2 + 0.6;
      const p2 = U.project3D(
        21.0 * Math.cos(a2),
        0,
        21.0 * Math.sin(a2),
        1.05,
        0,
        0.52,
        190,
        cx,
        cy
      );

      // 2. 更新主星与主椭圆暗轨
      U.setAttrs(orbitRing, { stroke: P.track, 'stroke-opacity': '0.95' });
      U.setAttrs(planetHalo, { fill: P.ink, 'fill-opacity': (P.glowAlpha * 0.44).toFixed(3) });
      U.setAttrs(planetCore, { fill: P.ink });

      // 3. 更新珊瑚主卫星前后景遮挡
      const r1 = U.lerp(1.95, 3.1, U.clamp((p1.z + orbitRx) / (orbitRx * 2), 0, 1));
      const f1 = p1.z >= 0;
      U.renderGlowDot(frontCoral, p1.x, p1.y, r1, P.accentHot, P.accent, P.glowAlpha * 1.1, f1 ? 1 : 0);
      U.renderGlowDot(backCoral, p1.x, p1.y, r1, P.accent, P.accent, P.glowAlpha * 0.6, f1 ? 0 : 0.72);

      // 4. 更新象牙次卫星前后景遮挡
      const r2 = U.lerp(1.4, 2.25, U.clamp((p2.z + 21) / 42, 0, 1));
      const f2 = p2.z >= 0;
      U.renderGlowDot(frontIvory, p2.x, p2.y, r2, P.ink, P.ink, P.glowAlpha * 0.35, f2 ? 0.95 : 0);
      U.renderGlowDot(backIvory, p2.x, p2.y, r2, P.inkSoft, P.ink, 0, f2 ? 0 : 0.55);
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'dual-satellite',
    index: '49',
    row: 9,
    col: 1,
    label: 'DUAL SATELLITE',
    titleZh: '双卫交汇主星',
    category: 'cosmos',
    summary: '左下角压阵的双卫星天体模型，珊瑚橙与象牙白双卫沿交叉倾角椭圆前后掩星交汇。',
    cycleSeconds: 2.7,
    create,
  });
}(window));
