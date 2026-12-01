/**
 * 04 Thinking Orbs — 03 SOLVING（求解归位）。
 * 多层纬圈先反向交错打乱，随后以阻尼「咔哒」声般的节奏瞬间对齐锁死，模拟复杂推理收敛。
 */
(function registerOrbSolving(globalScope) {
  'use strict';

  /**
   * 绘制 SOLVING 思考球当前帧（纬圈打乱→收敛归位循环）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawSolving(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 计算三段式求解节奏：0..0.46 拆解扰动 -> 0.46..0.72 阻尼收敛 -> 0.72..1.0 对齐闪光停顿
    const cycle = (t * 0.36) % 1;
    let scramble = 0;
    let solvedFlash = 0;
    if (cycle < 0.46) {
      scramble = U.easeInOutSine(cycle / 0.46);
    } else if (cycle < 0.72) {
      const u = (cycle - 0.46) / 0.26;
      scramble = Math.pow(1 - u, 3);
      if (u > 0.82) {
        solvedFlash = (u - 0.82) / 0.18;
      }
    } else {
      scramble = 0;
      solvedFlash = Math.max(0, 1 - (cycle - 0.72) / 0.22);
    }

    const rings = isCompact ? 5 : 7;
    const repelRadius = radius * 0.9;
    const dots = [];

    // 2. 逐层生成纬圈（交替正反向扭转并在收敛瞬间精确对齐经线）
    for (let rIdx = 0; rIdx < rings; rIdx += 1) {
      const v = (rIdx + 0.5) / rings;
      const lat = (v - 0.5) * Math.PI * 0.86;
      const y0 = Math.sin(lat);
      const ringR = Math.cos(lat);
      const dir = rIdx % 2 === 0 ? 1 : -1;
      const twist = scramble * dir * (1.25 + rIdx * 0.34);
      const baseSpin = t * 0.42;

      if (variant === 'contour') {
        const segs = isCompact ? 24 : 56;
        ctx.beginPath();
        for (let i = 0; i <= segs; i += 1) {
          const a = (i / segs) * Math.PI * 2 + twist + baseSpin;
          const radialPulse = 1 + scramble * 0.08 * Math.sin(a * 3 + rIdx);
          const p = U.rotate3D(Math.cos(a) * ringR * radialPulse, y0, Math.sin(a) * ringR * radialPulse, 0, 0.34);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.strokeStyle = solvedFlash > 0.15 ? palette.accent : (rIdx % 2 === 0 ? palette.primary : palette.secondary);
        ctx.globalAlpha = 0.32 + solvedFlash * 0.55;
        ctx.lineWidth = (isCompact ? 1.05 : 1.45) + solvedFlash * 0.9;
        ctx.stroke();
      } else {
        const count = isCompact ? Math.max(5, Math.round(ringR * 10)) : Math.max(6, Math.round(ringR * 18));
        for (let j = 0; j < count; j += 1) {
          const a = (j / count) * Math.PI * 2 + twist + baseSpin;
          const radialPop = 1 + scramble * 0.09 * Math.sin(j * 2 + rIdx);
          const p = U.rotate3D(Math.cos(a) * ringR * radialPop, y0, Math.sin(a) * ringR * radialPop, 0, 0.34);
          const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
          dots.push({
            x: rep.x,
            y: rep.y,
            z: p.z,
            r: (isCompact ? 1.0 : 1.35) + (p.z + 1) * (isCompact ? 0.35 : 0.62) + solvedFlash * 0.85,
            alpha: 0.16 + (p.z + 1) * 0.36 + solvedFlash * 0.3,
            color: solvedFlash > 0.2 ? palette.accent : (rIdx % 2 === 0 ? palette.primary : palette.secondary),
            glow: solvedFlash > 0.15 ? solvedFlash * 0.9 : 0,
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
    id: 'orb-solving',
    verb: 'solving',
    index: '03',
    label: 'SOLVING',
    titleZh: '求解归位',
    promptDemo: '正在拆解约束条件并验证最优逻辑路径…',
    summary: '模仿魔方层旋转的推理节奏：7 层纬圈粒子先正反交错打乱，再用三次阻尼曲线利落弹回对齐并短暂闪烁确认。',
    cycleSeconds: 2.78,
    draw: drawSolving,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawSolving, options);
    },
  });
}(window));
