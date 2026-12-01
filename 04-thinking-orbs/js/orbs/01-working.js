/**
 * 04 Thinking Orbs — 01 WORKING（轨道运算）。
 * 多层倾斜三维轨道上高速巡航的量子粒子，模拟 Agent 后台并发执行计算与工具调度。
 */
(function registerOrbWorking(globalScope) {
  'use strict';

  /**
   * 绘制 WORKING 思考球当前帧（支持 dots 点阵态与 contour 轨道线描态）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawWorking(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 按画布尺寸档位选择轨道层数与单轨采样密度
    const ringConfigs = isCompact
      ? [
          { tiltX: 0.65, tiltZ: 0.25, speed: 1.75, count: 9 },
          { tiltX: -0.7, tiltZ: 1.15, speed: -1.4, count: 9 },
          { tiltX: 0.2, tiltZ: -0.85, speed: 1.1, count: 8 },
        ]
      : [
          { tiltX: 0.68, tiltZ: 0.22, speed: 1.55, count: 22 },
          { tiltX: -0.62, tiltZ: 1.08, speed: -1.32, count: 20 },
          { tiltX: 0.34, tiltZ: -0.94, speed: 1.18, count: 18 },
          { tiltX: -0.22, tiltZ: 0.52, speed: 0.92, count: 16 },
        ];

    const repelRadius = radius * 0.85;
    const dots = [];

    // 2. 遍历各倾斜轨道计算三维投影，分别输出 contour 轨道线或 dots 粒子
    for (let rIdx = 0; rIdx < ringConfigs.length; rIdx += 1) {
      const cfg = ringConfigs[rIdx];
      const ringRadius = radius * (0.76 + (rIdx % 2) * 0.16);
      const orbitColor = rIdx % 2 === 0 ? palette.primary : palette.secondary;

      if (variant === 'contour') {
        const steps = isCompact ? 32 : 72;
        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const a = (i / steps) * Math.PI * 2 + t * cfg.speed;
          const x0 = Math.cos(a);
          const y0 = Math.sin(a) * Math.cos(cfg.tiltX);
          const z0 = Math.sin(a) * Math.sin(cfg.tiltX);
          const p = U.rotate3D(x0, y0, z0, t * 0.28 + cfg.tiltZ, 0.22);
          const rep = U.applyPointerRepel(cx + p.x * ringRadius, cy + p.y * ringRadius, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.strokeStyle = orbitColor;
        ctx.globalAlpha = 0.32 + (rIdx % 2) * 0.22;
        ctx.lineWidth = isCompact ? 1.1 : 1.55;
        ctx.stroke();

        // 在每条轨道上绘制一颗高亮领航微粒
        const headA = t * cfg.speed * 1.65 + rIdx * 1.4;
        const hx = Math.cos(headA);
        const hy = Math.sin(headA) * Math.cos(cfg.tiltX);
        const hz = Math.sin(headA) * Math.sin(cfg.tiltX);
        const hp = U.rotate3D(hx, hy, hz, t * 0.28 + cfg.tiltZ, 0.22);
        const hRep = U.applyPointerRepel(cx + hp.x * ringRadius, cy + hp.y * ringRadius, pointer, repelRadius);
        dots.push({
          x: hRep.x,
          y: hRep.y,
          z: hp.z,
          r: isCompact ? 1.8 : 3.2 * hp.scale,
          alpha: 0.95,
          color: palette.accent,
          glow: 0.85,
        });
      } else {
        for (let i = 0; i < cfg.count; i += 1) {
          const phase = (i / cfg.count) * Math.PI * 2;
          const a = phase + t * cfg.speed;
          const pulse = 0.5 + 0.5 * Math.sin(phase * 2 - t * 2.4 + rIdx);
          const x0 = Math.cos(a);
          const y0 = Math.sin(a) * Math.cos(cfg.tiltX);
          const z0 = Math.sin(a) * Math.sin(cfg.tiltX);
          const p = U.rotate3D(x0, y0, z0, t * 0.28 + cfg.tiltZ, 0.22);
          const rep = U.applyPointerRepel(cx + p.x * ringRadius, cy + p.y * ringRadius, pointer, repelRadius);
          const baseDotR = isCompact ? 1.05 : 1.35 + (p.z + 1) * 0.68 + pulse * 0.72;
          dots.push({
            x: rep.x,
            y: rep.y,
            z: p.z,
            r: baseDotR,
            alpha: 0.16 + (p.z + 1) * 0.34 + pulse * 0.25,
            color: pulse > 0.78 ? palette.accent : orbitColor,
            glow: pulse > 0.75 ? pulse * 0.65 : 0,
          });
        }
      }
    }

    // 3. 按景深顺序渲染点阵与微弱中心核心
    U.drawSortedDots(ctx, dots, palette.glow);
  }

  globalScope.ThinkingOrbsRegistry.register({
    id: 'orb-working',
    verb: 'working',
    index: '01',
    label: 'WORKING',
    titleZh: '轨道运算',
    promptDemo: '正在调用工具链并并发处理任务…',
    summary: '多组不同倾角的三维椭圆轨道反向旋转巡航，通过景深缩放与领航脉冲表达 Agent 后台持续运算的执行感。',
    cycleSeconds: 4.0,
    draw: drawWorking,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawWorking, options);
    },
  });
}(window));
