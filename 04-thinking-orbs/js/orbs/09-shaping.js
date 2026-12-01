/**
 * 04 Thinking Orbs — 09 SHAPING（形态塑形）。
 * 点阵轮廓在圆形 → 正三角形 → 正方形 → 菱形之间丝滑形变流转，模拟结构化数据与 UI 生成。
 */
(function registerOrbShaping(globalScope) {
  'use strict';

  /**
   * 绘制 SHAPING 思考球当前帧（几何轮廓连续形变：圆 → 三角 → 正方 → 六边形）。
   *
   * @param {object} env - OrbUtils.createOrbCanvas 提供的帧渲染上下文
   * @param {number} t - 累计动画时间（秒）
   * @returns {void}
   */
  function drawShaping(env, t) {
    const U = window.OrbUtils;
    const { ctx, cx, cy, radius, isCompact, variant, palette, pointer } = env;

    // 1. 懒缓存四组等点数目标几何轮廓（圆、正三角、正方形、正六边形）
    const sampleCount = isCompact ? 24 : 54;
    if (!drawShaping._cache || drawShaping._cache.count !== sampleCount) {
      drawShaping._cache = {
        count: sampleCount,
        shapes: [
          U.sampleRegularShape(0, sampleCount, -Math.PI / 2),
          U.sampleRegularShape(3, sampleCount, -Math.PI / 2),
          U.sampleRegularShape(4, sampleCount, -Math.PI / 4),
          U.sampleRegularShape(6, sampleCount, -Math.PI / 2),
        ],
      };
    }

    // 2. 按时间计算当前所在的形变区间与停顿+过渡缓动权重
    const shapes = drawShaping._cache.shapes;
    const phaseLen = 1.65;
    const rawIdx = (t / phaseLen) % shapes.length;
    const fromIdx = Math.floor(rawIdx);
    const toIdx = (fromIdx + 1) % shapes.length;
    const localU = rawIdx - fromIdx;
    // 前 30% 停顿展示清晰形态，后 70% 平滑形变至下一形态
    const morphT = localU < 0.3 ? 0 : U.easeInOutSine((localU - 0.3) / 0.7);
    const spin = t * 0.32;
    const cosS = Math.cos(spin);
    const sinS = Math.sin(spin);
    const repelRadius = radius * 0.9;

    // 3. 绘制内外双层同源形变轮廓，增强视觉纵深感
    const layers = isCompact ? [1.0] : [1.0, 0.62];
    const dots = [];

    for (let lIdx = 0; lIdx < layers.length; lIdx += 1) {
      const scaleR = radius * 0.94 * layers[lIdx];
      const layerColor = lIdx === 0 ? palette.primary : palette.secondary;

      if (variant === 'contour') {
        ctx.beginPath();
        for (let i = 0; i <= sampleCount; i += 1) {
          const idx = i % sampleCount;
          const aPt = shapes[fromIdx][idx];
          const bPt = shapes[toIdx][idx];
          const lx = U.lerp(aPt.x, bPt.x, morphT);
          const ly = U.lerp(aPt.y, bPt.y, morphT);
          const rx = lx * cosS - ly * sinS;
          const ry = lx * sinS + ly * cosS;
          const rep = U.applyPointerRepel(cx + rx * scaleR, cy + ry * scaleR, pointer, repelRadius);
          if (i === 0) ctx.moveTo(rep.x, rep.y);
          else ctx.lineTo(rep.x, rep.y);
        }
        ctx.closePath();
        ctx.strokeStyle = lIdx === 0 ? palette.accent : layerColor;
        ctx.globalAlpha = lIdx === 0 ? 0.9 : 0.42;
        ctx.lineWidth = lIdx === 0 ? (isCompact ? 1.5 : 2.15) : 1.35;
        ctx.stroke();
      } else {
        for (let i = 0; i < sampleCount; i += 1) {
          if (lIdx === 1 && i % 2 === 1) continue;
          const aPt = shapes[fromIdx][i];
          const bPt = shapes[toIdx][i];
          const lx = U.lerp(aPt.x, bPt.x, morphT);
          const ly = U.lerp(aPt.y, bPt.y, morphT);
          const rx = lx * cosS - ly * sinS;
          const ry = lx * sinS + ly * cosS;
          const rep = U.applyPointerRepel(cx + rx * scaleR, cy + ry * scaleR, pointer, repelRadius);
          const wave = 0.5 + 0.5 * Math.sin((i / sampleCount) * Math.PI * 2 - t * 3.4 + lIdx);

          dots.push({
            x: rep.x,
            y: rep.y,
            z: lIdx === 0 ? 0.8 + wave * 0.2 : 0.2,
            r: (isCompact ? 1.05 : 1.55) + wave * (isCompact ? 0.55 : 0.95) * (lIdx === 0 ? 1 : 0.72),
            alpha: (lIdx === 0 ? 0.42 + wave * 0.58 : 0.22 + wave * 0.36),
            color: lIdx === 0 && wave > 0.78 ? palette.accent : layerColor,
            glow: lIdx === 0 && wave > 0.82 ? 0.65 : 0,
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
    id: 'orb-shaping',
    verb: 'shaping',
    index: '09',
    label: 'SHAPING',
    titleZh: '形态塑形',
    promptDemo: '正在将推理结果塑形为组件与结构化输出…',
    summary: '通过等采样轮廓插值在圆、正三角、正方形与正六边形间周期停顿并平滑形变，表达从模糊构想到具象成品的演化。',
    cycleSeconds: 6.6,
    draw: drawShaping,
    create(container, options) {
      return globalScope.OrbUtils.createOrbCanvas(container, drawShaping, options);
    },
  });
}(window));
