/**
 * 04 Thinking Orbs — 07 COMPOSING（丝带撰稿）。
 * 多条并行起伏的能量波带在球面优雅横扫流动，模拟大模型流式生成回复与编排文案。
 */
(function registerOrbComposing(globalScope) {
  'use strict';

  /**
   * 绘制 COMPOSING 思考球当前帧（多带球面波形流动）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawComposing(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 构造并行波带层数与水平采样分辨率
    const bands = isCompact ? 4 : 6;
    const cols = isCompact ? 13 : 25;
    const repelRadius = radius * 0.9;
    const dots = [];

    // 2. 在球形包络内绘制逐行延迟起伏的写作波形带
    for (let b = 0; b < bands; b += 1) {
      const v = (b / (bands - 1)) * 2 - 1; // -1..1
      const yBase = v * 0.72;
      const maxHalfX = Math.sqrt(Math.max(0.08, 1 - yBase * yBase));
      const bandColor = b % 2 === 0 ? palette.primary : palette.secondary;

      if (variant === 'contour') {
        ctx.beginPath();
        for (let c = 0; c <= cols; c += 1) {
          const u = (c / cols) * 2 - 1;
          const xNorm = u * maxHalfX;
          const waveY = Math.sin(u * 3.4 - t * 3.6 + b * 0.75) * 0.14 * (1 - Math.abs(u) * 0.35);
          const zNorm = Math.cos(u * 3.4 - t * 3.6 + b * 0.75) * 0.25;
          const p = U.rotate3D(xNorm, yBase + waveY, zNorm, 0.18 * Math.sin(t * 0.7), 0.16);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
          if (c === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.strokeStyle = b === Math.floor(bands / 2) ? palette.accent : bandColor;
        ctx.globalAlpha = 0.28 + (1 - Math.abs(v) * 0.48) * 0.62;
        ctx.lineWidth = isCompact ? 1.15 : 1.75;
        ctx.stroke();
      } else {
        for (let c = 0; c < cols; c += 1) {
          const u = (c / (cols - 1)) * 2 - 1;
          const xNorm = u * maxHalfX;
          const wavePhase = u * 3.6 - t * 3.8 + b * 0.72;
          const waveY = Math.sin(wavePhase) * 0.14 * (1 - Math.abs(u) * 0.3);
          const crest = 0.5 + 0.5 * Math.cos(wavePhase);
          const zNorm = (crest - 0.5) * 0.65;
          const p = U.rotate3D(xNorm, yBase + waveY, zNorm, 0.16 * Math.sin(t * 0.65), 0.15);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
          const edgeFade = Math.sqrt(Math.max(0.05, 1 - u * u * 0.82));

          dots.push({
            x: rep.x,
            y: rep.y,
            z: p.z,
            r: (isCompact ? 0.88 : 1.1) + crest * (isCompact ? 0.8 : 1.55) * edgeFade,
            alpha: (0.16 + crest * 0.78) * edgeFade,
            color: crest > 0.76 ? palette.accent : bandColor,
            glow: crest > 0.8 ? 0.65 : 0,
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
    id: 'orb-composing',
    verb: 'composing',
    index: '07',
    label: 'COMPOSING',
    titleZh: '丝带撰稿',
    promptDemo: '正在组织语言并流式撰写完整回复…',
    summary: '在圆形包络内排列 6 层逐行错峰的行进波带，波峰流光如墨迹与文字行连续涌出，贴合文本流式生成场景。',
    cycleSeconds: 3.3,
    draw: drawComposing,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawComposing, options);
    },
  });
}(window));
