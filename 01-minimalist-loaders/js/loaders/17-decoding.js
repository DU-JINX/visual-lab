/**
 * Loader 17 — DECODING（3D 双螺旋解码）
 * 横向 DNA 双螺旋正弦链交织旋转，依据 3D 景深精确遮挡与明暗分层，朱橘圆点穿梭于前后链之间。
 */
(function registerDecodingLoader(globalScope) {
  'use strict';

  /**
   * 创建 17 DECODING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cy = TOKENS.centerY;
    const xStart = 30;
    const xEnd = 90;
    const amp = 10.6;
    const waves = 1.48;
    const segPerStrand = 36;
    const totalSegs = segPerStrand * 2;
    const cycle = 2.1;

    // 1. 预创建固定数量的 SVG 线段池（分后半层、后橘点、前半层、前橘点），实现零 DOM 抖动 Z 排序
    const svg = U.createRootSvg(container, '17 DECODING Loader');
    const backPool = [];
    for (let i = 0; i < segPerStrand; i += 1) {
      backPool.push(U.createEl('line', {
        'stroke-linecap': 'round',
      }, svg));
    }
    const dotBack = U.createAccentDot(svg);
    const frontPool = [];
    for (let i = 0; i < segPerStrand; i += 1) {
      frontPool.push(U.createEl('line', {
        'stroke-linecap': 'round',
      }, svg));
    }
    const dotFront = U.createAccentDot(svg);
    const allPool = backPool.concat(frontPool);

    /**
     * 根据累计时间计算双螺旋各微段 3D 景深并按 Z 顺序绘制。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const phaseShift = (elapsed / cycle) * Math.PI * 2;
      const segments = [];

      // 2. 采样两条反相 180° 的螺旋链（A 链与 B 链），记录每微段的中点深度 z
      for (let strand = 0; strand < 2; strand += 1) {
        const phaseOffset = strand === 0 ? 0 : Math.PI;
        for (let i = 0; i < segPerStrand; i += 1) {
          const s0 = i / segPerStrand;
          const s1 = (i + 1) / segPerStrand;
          const sm = (s0 + s1) * 0.5;

          const x0 = U.lerp(xStart, xEnd, s0);
          const x1 = U.lerp(xStart, xEnd, s1);
          const a0 = s0 * waves * Math.PI * 2 - phaseShift + phaseOffset;
          const a1 = s1 * waves * Math.PI * 2 - phaseShift + phaseOffset;
          const am = sm * waves * Math.PI * 2 - phaseShift + phaseOffset;

          const y0 = cy + amp * Math.sin(a0);
          const y1 = cy + amp * Math.sin(a1);
          const z = Math.cos(am);

          // 两侧端头微幅渐隐，呈现悬浮双链优雅收边
          const edgeFade = U.smoothstep(Math.min(sm, 1 - sm) / 0.14);
          segments.push({ x0, y0, x1, y1, z, edgeFade });
        }
      }

      // 3. 严格按 z 从后到前排序，使前景碳黑链自然覆盖背景浅灰链
      segments.sort((a, b) => a.z - b.z);
      for (let i = 0; i < totalSegs; i += 1) {
        const seg = segments[i];
        const depth = (seg.z + 1) * 0.5;
        const strokeColor = U.lerpColor('#CECEC8', TOKENS.ink, U.easeInOutSine(depth));
        const strokeW = U.lerp(1.85, 2.55, depth);
        U.setAttrs(allPool[i], {
          x1: seg.x0.toFixed(2),
          y1: seg.y0.toFixed(2),
          x2: seg.x1.toFixed(2),
          y2: seg.y1.toFixed(2),
          stroke: strokeColor,
          'stroke-width': strokeW.toFixed(2),
          'stroke-opacity': seg.edgeFade.toFixed(3),
        });
      }

      // 4. 朱橘圆点沿中段螺旋绕行穿梭，处于后链时切至背景层并微柔化，还原原视频景深穿透感
      const dotS = 0.5 + 0.16 * Math.sin(phaseShift * 0.5);
      const dotAngle = dotS * waves * Math.PI * 2 - phaseShift;
      const dotX = U.lerp(xStart, xEnd, dotS);
      const dotY = cy + amp * Math.sin(dotAngle);
      const dotZ = Math.cos(dotAngle);
      const dotDepth = (dotZ + 1) * 0.5;
      const isFront = dotZ >= 0;
      const dotR = U.lerp(3.2, 4.05, dotDepth);
      const dotOp = U.lerp(0.58, 1.0, dotDepth);

      U.setAttrs(dotFront, {
        cx: dotX.toFixed(2),
        cy: dotY.toFixed(2),
        r: dotR.toFixed(2),
        'fill-opacity': isFront ? dotOp.toFixed(3) : '0',
      });
      U.setAttrs(dotBack, {
        cx: dotX.toFixed(2),
        cy: dotY.toFixed(2),
        r: dotR.toFixed(2),
        'fill-opacity': isFront ? '0' : dotOp.toFixed(3),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'decoding',
    index: '17',
    label: 'DECODING',
    titleZh: '双链解码',
    summary: '72 段实时 Z 深度排序的 3D DNA 双螺旋波形，前链深黑、后链浅灰自然交错，朱橘点在前后链间立体穿梭。',
    cycleSeconds: 2.1,
    create,
  });
}(window));
