/**
 * 04 Thinking Orbs — 08 BREATHING（呼吸待命）。
 * 多层柔和能量环以自然呼吸节律缓缓形变舒张，适合 AI 空闲待命或低干扰静默思考态。
 */
(function registerOrbBreathing(globalScope) {
  'use strict';

  /**
   * 绘制 BREATHING 思考球当前帧（有机噪声呼吸点环 / 多层等高线呼吸）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawBreathing(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 以缓慢自然呼吸节律（约 4.2s 周期）驱动整体缩放与轻微有机扰动
    const breath = 0.5 + 0.5 * Math.sin(t * 1.5 - Math.PI / 2);
    const layers = isCompact ? 2 : 4;
    const repelRadius = radius * 0.9;
    const dots = [];

    // 2. 逐层渲染带有 2/3/4 次谐波有机形变的闭合环
    for (let layer = 0; layer < layers; layer += 1) {
      const layerFrac = layers > 1 ? layer / (layers - 1) : 1;
      const baseR = radius * (0.5 + layerFrac * 0.46) * (0.86 + breath * 0.16);
      const count = isCompact ? Math.round(16 + layer * 8) : Math.round(28 + layer * 14);
      const layerColor = layer === 0 ? palette.accent : (layer % 2 === 1 ? palette.primary : palette.secondary);

      if (variant === 'contour') {
        const steps = isCompact ? 36 : 84;
        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const a = (i / steps) * Math.PI * 2;
          const organic =
            Math.sin(a * 3 + t * 1.25 + layer * 0.8) * 0.08 +
            Math.cos(a * 2 - t * 0.95 + layer * 1.1) * 0.06;
          const r = baseR * (1 + organic * (0.55 + breath * 0.45));
          const rep = U.applyPointerRepel(cx + Math.cos(a) * r, cy + Math.sin(a) * r, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.closePath();
        ctx.strokeStyle = layerColor;
        ctx.globalAlpha = (0.28 + (1 - layerFrac) * 0.55) * (0.7 + breath * 0.3);
        ctx.lineWidth = layer === 0 ? (isCompact ? 1.5 : 2.1) : (isCompact ? 1.0 : 1.35);
        ctx.stroke();
      } else {
        for (let i = 0; i < count; i += 1) {
          const a = (i / count) * Math.PI * 2 + t * (layer % 2 === 0 ? 0.18 : -0.14);
          const organic =
            Math.sin(a * 3 + t * 1.25 + layer * 0.8) * 0.08 +
            Math.cos(a * 2 - t * 0.95 + layer * 1.1) * 0.06;
          const r = baseR * (1 + organic);
          const shimmer = 0.5 + 0.5 * Math.sin(a * 2 - t * 1.8 + layer);
          const rep = U.applyPointerRepel(cx + Math.cos(a) * r, cy + Math.sin(a) * r, pointer, repelRadius);

          dots.push({
            x: rep.x,
            y: rep.y,
            z: 1 - layerFrac + shimmer * 0.2,
            r: (isCompact ? 0.95 : 1.3) + (1 - layerFrac) * (isCompact ? 0.55 : 0.95) + breath * 0.45,
            alpha: (0.22 + (1 - layerFrac) * 0.55 + shimmer * 0.2) * (0.72 + breath * 0.28),
            color: layerColor,
            glow: layer === 0 ? breath * 0.65 : 0,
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
    id: 'orb-breathing',
    verb: 'breathing',
    index: '08',
    label: 'BREATHING',
    titleZh: '呼吸待命',
    promptDemo: '准备就绪，随时等待你的下一条指令…',
    summary: '四层有机谐波轮廓以 4.2 秒深呼吸节律轻柔舒张收缩，能量集中而不抢眼，适合常驻待命与静默等待态。',
    cycleSeconds: 4.19,
    draw: drawBreathing,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawBreathing, options);
    },
  });
}(window));
