/**
 * Loader 02 (R1C2) — PLANETARY ORBIT（倾角行星环）
 * 实心暖白主星居中，倾斜椭圆轨道上珊瑚卫星做真 3D 前后遮挡环绕，左上伴有微弱伴星。
 */
(function registerLoader02(globalScope) {
  'use strict';

  /**
   * 创建 02 PLANETARY ORBIT 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cx = 60;
    const cy = 60;
    const orbitRx = 24.5;
    const tiltRad = -0.32;
    const pitchRad = 1.22;
    const cycle = 2.8;

    // 1. 按“后景卫星 → 椭圆轨道 → 中心主星 → 前景卫星”顺序建层，实现自然前后遮挡
    const svg = U.createRootSvg(container, '02 PLANETARY ORBIT');
    const backMoon = U.createGlowDot(svg, 2.5);
    const backMini = U.createEl('circle', { r: 1.55 }, svg);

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
    const frontMini = U.createEl('circle', { r: 1.55 }, svg);

    /**
     * 渲染单帧行星、轨道与双卫星 3D 遮挡关系。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 计算珊瑚主卫星与倾斜次卫星的三维投影坐标
      const a1 = (elapsed / cycle) * Math.PI * 2;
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

      const a2 = -(elapsed / (cycle * 1.5)) * Math.PI * 2 + 1.9;
      const p2 = U.project3D(
        18.5 * Math.cos(a2),
        0,
        18.5 * Math.sin(a2),
        1.02,
        0,
        0.68,
        190,
        cx,
        cy
      );

      // 3. 更新主星与轨道颜色
      U.setAttrs(orbitRing, { stroke: P.track, 'stroke-opacity': '0.95' });
      U.setAttrs(planetHalo, { fill: P.ink, 'fill-opacity': (P.glowAlpha * 0.42).toFixed(3) });
      U.setAttrs(planetCore, { fill: P.ink });

      // 4. 根据 Z 轴正负切换前后景卫星显隐与景深缩放
      const r1 = U.lerp(1.9, 3.05, U.clamp((p1.z + orbitRx) / (orbitRx * 2), 0, 1));
      const front1 = p1.z >= 0;
      U.renderGlowDot(frontMoon, p1.x, p1.y, r1, P.accentHot, P.accent, P.glowAlpha, front1 ? 1 : 0);
      U.renderGlowDot(backMoon, p1.x, p1.y, r1, P.accent, P.accent, P.glowAlpha * 0.6, front1 ? 0 : 0.72);

      const front2 = p2.z >= 0;
      const r2 = U.lerp(1.25, 1.95, U.clamp((p2.z + 18.5) / 37, 0, 1));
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
    id: 'planetary-orbit',
    index: '02',
    row: 1,
    col: 2,
    label: 'PLANETARY ORBIT',
    titleZh: '倾角行星环',
    category: 'cosmos',
    summary: '中心实心球体配 -18° 倾角椭圆细环，珊瑚主卫星与微弱伴星在三维空间前后穿插环绕。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
