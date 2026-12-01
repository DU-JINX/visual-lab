/**
 * 04 Thinking Orbs — 02 SEARCHING（经线检索）。
 * 一条高能经线扫描光带环绕 Fibonacci 球面点阵持续扫掠，模拟 Agent 检索文档与知识库。
 */
(function registerOrbSearching(globalScope) {
  'use strict';

  /**
   * 绘制 SEARCHING 思考球当前帧（经线扫描点阵球 / 经纬线扫描网）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawSearching(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 懒缓存 Fibonacci 球面采样点，保证独立导出时零外部闭包依赖
    if (!drawSearching._cache) {
      drawSearching._cache = {
        standard: U.createFibonacciSphere(118),
        compact: U.createFibonacciSphere(34),
      };
    }

    const rotY = t * 0.58;
    const rotX = 0.28;
    const scanLon = ((t * 2.15) % (Math.PI * 2)) - Math.PI;
    const repelRadius = radius * 0.9;

    // 2. Contour 模式绘制经线轮廓与高亮扫描子午线
    if (variant === 'contour') {
      const meridians = isCompact ? 5 : 9;
      for (let m = 0; m < meridians; m += 1) {
        const lon = (m / meridians) * Math.PI * 2 - Math.PI;
        const dLon = Math.abs(Math.atan2(Math.sin(lon - scanLon), Math.cos(lon - scanLon)));
        const hit = Math.exp(-Math.pow(dLon / 0.42, 2));
        ctx.beginPath();
        const segs = isCompact ? 20 : 48;
        for (let i = 0; i <= segs; i += 1) {
          const lat = (i / segs - 0.5) * Math.PI;
          const x0 = Math.cos(lat) * Math.cos(lon);
          const y0 = Math.sin(lat);
          const z0 = Math.cos(lat) * Math.sin(lon);
          const p = U.rotate3D(x0, y0, z0, rotY, rotX);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.strokeStyle = hit > 0.35 ? palette.accent : palette.primary;
        ctx.globalAlpha = 0.16 + hit * 0.8;
        ctx.lineWidth = (isCompact ? 1.0 : 1.3) + hit * (isCompact ? 0.9 : 1.8);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return;
    }

    // 3. Dots 模式遍历球面点，计算与扫描经线的角距离并放大高亮
    const pts = isCompact ? drawSearching._cache.compact : drawSearching._cache.standard;
    const dots = [];
    for (let i = 0; i < pts.length; i += 1) {
      const pt = pts[i];
      const p = U.rotate3D(pt.x, pt.y, pt.z, rotY, rotX);
      const dLon = Math.abs(Math.atan2(Math.sin(pt.lon - scanLon), Math.cos(pt.lon - scanLon)));
      const scanHit = Math.exp(-Math.pow(dLon / 0.34, 2));
      const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);

      dots.push({
        x: rep.x,
        y: rep.y,
        z: p.z,
        r: (isCompact ? 0.9 : 1.2) + (p.z + 1) * (isCompact ? 0.38 : 0.62) + scanHit * (isCompact ? 0.95 : 1.65),
        alpha: 0.12 + (p.z + 1) * 0.28 + scanHit * 0.62,
        color: scanHit > 0.42 ? palette.accent : palette.primary,
        glow: scanHit > 0.45 ? scanHit : 0,
      });
    }

    U.drawSortedDots(ctx, dots, palette.glow);
  }

  globalScope.ThinkingOrbsRegistry.register({
    id: 'orb-searching',
    verb: 'searching',
    index: '02',
    label: 'SEARCHING',
    titleZh: '经线检索',
    promptDemo: '正在向量知识库与上下文中检索关联片段…',
    summary: '在 Fibonacci 均匀球面点阵上构造一条高频扫描子午线，粒子随角距离高斯高亮放大，直观传达雷达式语义搜索。',
    cycleSeconds: 2.9,
    draw: drawSearching,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawSearching, options);
    },
  });
}(window));
