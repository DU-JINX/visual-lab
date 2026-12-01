/**
 * 04 Thinking Orbs — 04 LISTENING（声波聆听）。
 * 球面同心波环随声学谐波由赤道向外层层起伏，模拟语音输入实时拾音与频谱响应。
 */
(function registerOrbListening(globalScope) {
  'use strict';

  /**
   * 绘制 LISTENING 思考球当前帧（声波谐振点环 / 声纹同心等高线）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawListening(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 定义声波同心环层数与双频合成语音包络
    const ringCount = isCompact ? 3 : 5;
    const repelRadius = radius * 0.9;
    const dots = [];

    // 2. 逐环计算声波谐振位移（外圈延迟相位形成声波扩散观感）
    for (let rIdx = 0; rIdx < ringCount; rIdx += 1) {
      const ratio = (rIdx + 1) / ringCount;
      const baseR = radius * (0.3 + ratio * 0.72);
      const samples = isCompact ? Math.round(10 + ratio * 12) : Math.round(18 + ratio * 28);
      const ringColor = rIdx % 2 === 0 ? palette.primary : palette.secondary;

      if (variant === 'contour') {
        ctx.beginPath();
        for (let i = 0; i <= samples; i += 1) {
          const a = (i / samples) * Math.PI * 2;
          const wave =
            Math.sin(a * 4 - t * 4.2 + rIdx * 0.9) * 0.085 +
            Math.cos(a * 2 + t * 2.9 - rIdx * 0.7) * 0.065;
          const amp = (0.55 + 0.45 * Math.sin(t * 3.1 - ratio * 2.6)) * radius * wave;
          const r = baseR + amp;
          const rep = U.applyPointerRepel(cx + Math.cos(a) * r, cy + Math.sin(a) * r, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.closePath();
        ctx.strokeStyle = rIdx === ringCount - 1 ? palette.accent : ringColor;
        ctx.globalAlpha = 0.25 + (1 - ratio * 0.45) * 0.65;
        ctx.lineWidth = isCompact ? 1.15 : 1.65;
        ctx.stroke();
      } else {
        for (let i = 0; i < samples; i += 1) {
          const a = (i / samples) * Math.PI * 2 + t * (rIdx % 2 === 0 ? 0.22 : -0.18);
          const wave =
            Math.sin(a * 3 - t * 4.5 + rIdx * 1.1) * 0.5 +
            Math.sin(a * 5 + t * 3.1 - rIdx * 0.6) * 0.35 +
            Math.cos(t * 2.4 - ratio * 3.2) * 0.4;
          const energy = U.clamp(0.5 + wave * 0.48, 0, 1);
          const radialShift = (energy - 0.5) * radius * 0.22;
          const r = baseR + radialShift;
          const rep = U.applyPointerRepel(cx + Math.cos(a) * r, cy + Math.sin(a) * r, pointer, repelRadius);

          dots.push({
            x: rep.x,
            y: rep.y,
            z: energy,
            r: (isCompact ? 0.95 : 1.2) + energy * (isCompact ? 0.9 : 1.75),
            alpha: 0.18 + energy * 0.82,
            color: energy > 0.74 ? palette.accent : ringColor,
            glow: energy > 0.72 ? energy * 0.75 : 0,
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
    id: 'orb-listening',
    verb: 'listening',
    index: '04',
    label: 'LISTENING',
    titleZh: '声波聆听',
    promptDemo: '正在实时聆听语音指令并提取声学特征…',
    summary: '多层同心环叠加双频声学谐波与径向扩散包络，无需真实麦克风权限即可呈现细腻自然的拾音呼吸感。',
    cycleSeconds: 3.2,
    draw: drawListening,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawListening, options);
    },
  });
}(window));
