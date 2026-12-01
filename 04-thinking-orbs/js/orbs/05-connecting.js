/**
 * 04 Thinking Orbs — 05 CONNECTING（星图互联）。
 * 空间节点旋转漂移时按邻近阈值动态连接成星座网络，模拟 MCP / 多智能体握手互联。
 */
(function registerOrbConnecting(globalScope) {
  'use strict';

  /**
   * 绘制 CONNECTING 思考球当前帧（动态星座节点连线图）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawConnecting(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 生成确定性伪随机三维轨道种子，避免独立导出出现外部依赖
    const nodeCount = isCompact ? 11 : 24;
    if (!drawConnecting._seeds || drawConnecting._seeds.length < 24) {
      const seeds = [];
      for (let i = 0; i < 24; i += 1) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        seeds.push({
          phi,
          theta,
          wobbleSpeed: 0.65 + (i % 5) * 0.24,
          wobbleAmp: 0.14 + (i % 4) * 0.05,
        });
      }
      drawConnecting._seeds = seeds;
    }

    // 2. 计算当前帧各节点投影坐标与指针排斥偏移
    const repelRadius = radius * 0.9;
    const nodes = [];
    for (let i = 0; i < nodeCount; i += 1) {
      const s = drawConnecting._seeds[i];
      const phi = s.phi + Math.sin(t * s.wobbleSpeed + i) * s.wobbleAmp;
      const theta = s.theta + t * 0.52 + Math.cos(t * 0.7 + i * 0.6) * 0.18;
      const radial = 0.72 + 0.28 * Math.sin(t * 1.15 + i * 1.3);
      const x0 = Math.sin(phi) * Math.cos(theta) * radial;
      const y0 = Math.cos(phi) * radial;
      const z0 = Math.sin(phi) * Math.sin(theta) * radial;
      const p = U.rotate3D(x0, y0, z0, t * 0.24, 0.25);
      const rep = U.applyPointerRepel(cx + p.x * radius, cy + p.y * radius, pointer, repelRadius);
      nodes.push({ x: rep.x, y: rep.y, z: p.z, idx: i });
    }

    // 3. 按动态距离阈值绘制节点之间的神经网络连线
    const maxDist = radius * (variant === 'contour' ? 0.96 : 0.78);
    ctx.lineCap = 'round';
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const proximity = 1 - dist / maxDist;
          const depthFactor = 0.35 + ((a.z + b.z) * 0.25 + 0.5) * 0.65;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = proximity > 0.62 ? palette.accent : palette.line;
          ctx.globalAlpha = U.clamp(proximity * depthFactor * (variant === 'contour' ? 0.85 : 0.68), 0.04, 0.9);
          ctx.lineWidth = (isCompact ? 0.75 : 1.0) + proximity * (variant === 'contour' ? 1.15 : 0.6);
          ctx.stroke();
        }
      }
    }

    // 4. 在连线之上按景深渲染星图节点
    const dots = nodes.map((n) => ({
      x: n.x,
      y: n.y,
      z: n.z,
      r: (isCompact ? 1.1 : variant === 'contour' ? 1.55 : 2.1) + (n.z + 1) * (isCompact ? 0.35 : 0.65),
      alpha: 0.26 + (n.z + 1) * 0.37,
      color: n.idx % 4 === 0 ? palette.accent : palette.primary,
      glow: n.z > 0.35 ? 0.55 : 0,
    }));
    U.drawSortedDots(ctx, dots, palette.glow);
  }

  globalScope.ThinkingOrbsRegistry.register({
    id: 'orb-connecting',
    verb: 'connecting',
    index: '05',
    label: 'CONNECTING',
    titleZh: '星图互联',
    promptDemo: '正在与 MCP 服务及协同节点建立上下文连接…',
    summary: '24 枚三维轨道节点在球腔内缓慢漂移，当欧氏距离落入阈值内即实时连线，清晰表达多节点握手与上下文聚合。',
    cycleSeconds: 4.8,
    draw: drawConnecting,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawConnecting, options);
    },
  });
}(window));
