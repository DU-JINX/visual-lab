/**
 * Loader 12 — SPIRAL（阿基米德螺线无缝外扩）
 * 3.15 圈阿基米德螺线浅灰轨道上，碳黑圆头携渐变弧段由中心向外螺旋攀升，首尾双通道无缝衔接。
 */
(function registerSpiralLoader(globalScope) {
  'use strict';

  /**
   * 创建 12 SPIRAL 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const turns = 3.15;
    const maxTheta = Math.PI * 2 * turns;
    const minR = 1.6;
    const maxR = 24.4;
    const cycle = 2.0;
    const spanNormalized = 0.28;

    /**
     * 计算阿基米德螺线在归一化参数 u ∈ [0, 1] 处的平面坐标。
     *
     * @param {number} u - 归一化弧参数 [0, 1]
     * @returns {{x: number, y: number}} 螺线坐标
     */
    function spiralPoint(u) {
      const clampedU = U.clamp(u, 0, 1);
      const theta = -Math.PI / 2 + clampedU * maxTheta;
      const r = U.lerp(minR, maxR, clampedU);
      return {
        x: cx + r * Math.cos(theta),
        y: cy + r * Math.sin(theta),
      };
    }

    // 1. 绘制完整阿基米德浅银底轨
    const svg = U.createRootSvg(container, '12 SPIRAL Loader');
    const trackPts = [];
    const trackSamples = 160;
    for (let i = 0; i <= trackSamples; i += 1) {
      trackPts.push(spiralPoint(i / trackSamples));
    }

    U.createEl('path', {
      d: U.pointsToPath(trackPts, false),
      stroke: TOKENS.track,
      'stroke-width': 1.35,
      'stroke-linecap': 'round',
    }, svg);

    /**
     * 创建单通道螺旋追踪器（支持尾端滑出外圈时下一周期圆头同步自中心涌出）。
     *
     * @returns {{arcEl: SVGPathElement, dotEl: SVGCircleElement}} 通道节点对
     */
    function createPassNodes() {
      const arcEl = U.createEl('path', {
        stroke: TOKENS.ink,
        'stroke-width': 2.35,
        'stroke-linecap': 'round',
      }, svg);
      const dotEl = U.createEl('circle', {
        cx,
        cy,
        r: 2.55,
        fill: TOKENS.ink,
      }, svg);
      return { arcEl, dotEl };
    }

    const passA = createPassNodes();
    const passB = createPassNodes();

    /**
     * 更新单个螺旋通道在区间 [tailU, headU] 内的可见弧段与领跑圆点。
     *
     * @param {{arcEl: SVGPathElement, dotEl: SVGCircleElement}} pass - 通道元素
     * @param {number} rawHeadU - 未裁剪的前沿参数
     * @returns {void}
     */
    function updatePass(pass, rawHeadU) {
      const rawTailU = rawHeadU - spanNormalized;
      const visStart = U.clamp(rawTailU, 0, 1);
      const visEnd = U.clamp(rawHeadU, 0, 1);

      if (visEnd - visStart <= 0.004) {
        pass.arcEl.setAttribute('opacity', '0');
        pass.dotEl.setAttribute('opacity', '0');
        return;
      }

      const steps = 26;
      const pts = [];
      for (let i = 0; i <= steps; i += 1) {
        pts.push(spiralPoint(U.lerp(visStart, visEnd, i / steps)));
      }
      pass.arcEl.setAttribute('d', U.pointsToPath(pts, false));
      pass.arcEl.setAttribute('opacity', '1');

      // 当前沿仍在螺线内部时显示实心领跑圆头，抵达外圈顶端后平滑隐去
      if (rawHeadU >= 0.01 && rawHeadU <= 1.02) {
        const dotPos = spiralPoint(visEnd);
        const fadeEdge = rawHeadU > 0.94 ? 1 - (rawHeadU - 0.94) / 0.08 : U.clamp(rawHeadU / 0.06, 0, 1);
        U.setAttrs(pass.dotEl, {
          cx: dotPos.x.toFixed(2),
          cy: dotPos.y.toFixed(2),
          opacity: U.clamp(fadeEdge, 0, 1).toFixed(2),
        });
      } else {
        pass.dotEl.setAttribute('opacity', '0');
      }
    }

    /**
     * 根据累计时间驱动双通道螺旋推进。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 主通道推进于 [0, 1]，次通道偏移 +1 实现外圈收尾与中心新生的同步交叠
      const p = U.mod(elapsed, cycle) / cycle;
      updatePass(passA, p);
      updatePass(passB, p + 1);
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'spiral',
    index: '12',
    label: 'SPIRAL',
    titleZh: '阿基米德螺线',
    summary: '3.15 圈等距阿基米德螺线上，碳黑圆头领跑弧段自圆心向外圈匀速旋出；外圈弧尾消隐瞬间新圆头同步自圆心诞生。',
    cycleSeconds: 2.0,
    create,
  });
}(window));
