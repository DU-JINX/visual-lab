/**
 * 04 Thinking Orbs — 06 WEAVING（三股编织）。
 * 三股交错正弦螺旋点流环绕球体持续编织融合，模拟多源信息综合与多路思维链汇总。
 */
(function registerOrbWeaving(globalScope) {
  'use strict';

  /**
   * 绘制 WEAVING 思考球当前帧（三股立体编织粒子 / 编织流光缎带）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawWeaving(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 定义三股等相位差编织流及其配色映射
    const strandColors = [palette.primary, palette.secondary, palette.accent];
    const samples = isCompact ? 22 : 52;
    const repelRadius = radius * 0.9;
    const dots = [];

    // 2. 逐股计算球面双频正弦编织轨迹
    for (let strand = 0; strand < 3; strand += 1) {
      const phase = (strand * Math.PI * 2) / 3;
      const color = strandColors[strand];

      if (variant === 'contour') {
        ctx.beginPath();
        for (let i = 0; i <= samples; i += 1) {
          const u = (i / samples) * Math.PI * 2 + t * 1.15;
          const lat = Math.sin(u * 2 + phase) * 0.64;
          const lon = u + phase * 0.35;
          const x0 = Math.cos(lat) * Math.cos(lon);
          const y0 = Math.sin(lat);
          const z0 = Math.cos(lat) * Math.sin(lon);
          const p = U.rotate3D(x0, y0, z0, t * 0.2, 0.2);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.closePath();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = isCompact ? 1.25 : 1.9;
        ctx.stroke();
      } else {
        for (let i = 0; i < samples; i += 1) {
          const u = (i / samples) * Math.PI * 2 + t * 1.15;
          const lat = Math.sin(u * 2 + phase) * 0.64;
          const lon = u + phase * 0.35;
          const x0 = Math.cos(lat) * Math.cos(lon);
          const y0 = Math.sin(lat);
          const z0 = Math.cos(lat) * Math.sin(lon);
          const p = U.rotate3D(x0, y0, z0, t * 0.2, 0.2);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);

          dots.push({
            x: rep.x,
            y: rep.y,
            z: p.z,
            r: (isCompact ? 1.0 : 1.45) + (p.z + 1) * (isCompact ? 0.45 : 0.92),
            alpha: 0.14 + (p.z + 1) * 0.42,
            color,
            glow: p.z > 0.45 ? (p.z - 0.35) * 0.9 : 0,
          });
        }
      }
    }

    if (variant !== 'contour') {
      U.drawSortedDots(ctx, dots, palette.glow);
    }
    ctx.globalAlpha = 1;
  }

  globalScope.ThinkingOrbsRegistry.register({
    id: 'orb-weaving',
    verb: 'weaving',
    index: '06',
    label: 'WEAVING',
    titleZh: '三股编织',
    promptDemo: '正在综合多路推理分支并编织结构化结论…',
    summary: '三条相位差 120° 的立体双频正弦丝带在球面上往复交错穿插，经景深排序后清晰呈现前后遮挡的编织质感。',
    cycleSeconds: 5.4,
    draw: drawWeaving,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawWeaving, options);
    },
  });
}(window));
