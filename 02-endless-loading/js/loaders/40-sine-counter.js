/**
 * Loader 40 (R7C4) — SINE COUNTER（反相正弦丝带）
 * 与第 04 格呈镜像反相的水平 S 形波浪彗星，拖出柔滑渐细的珊瑚橙丝带尾迹。
 */
(function registerLoader40(globalScope) {
  'use strict';

  /**
   * 创建 40 SINE COUNTER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.3;
    const trailSteps = 16;

    // 1. 初始化暗色波带导轨与反相彗星
    const svg = U.createRootSvg(container, '40 SINE COUNTER');
    const guide = U.createEl('path', {
      'stroke-width': 1.15,
      'stroke-linecap': 'round',
    }, svg);
    const comet = U.createComet(svg, trailSteps);

    const guidePts = [];
    for (let i = 0; i <= 48; i += 1) {
      const a = (i / 48) * Math.PI * 2;
      guidePts.push({
        x: 60 + 22 * Math.sin(a),
        y: 60 - 8.8 * Math.sin(a * 2),
      });
    }
    const guidePath = U.pointsToPath(guidePts, true);

    /**
     * 计算指定时刻的反相双频正弦坐标。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 坐标点
     */
    function pointAt(t) {
      const a = -(t / cycle) * Math.PI * 2 + 2.8;
      return {
        x: 60 + 22 * Math.sin(a),
        y: 60 - 8.8 * Math.sin(a * 2),
      };
    }

    /**
     * 渲染单帧反相正弦流光彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 采样彗星历史轨迹序列
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(pointAt(elapsed - i * 0.022));
      }

      // 3. 更新参考暗轨与丝带彗星
      U.setAttrs(guide, { d: guidePath, stroke: P.track, 'stroke-opacity': '0.52' });
      U.renderComet(comet, pts, P, { headRadius: 2.9, headWidth: 3.7, tailWidth: 0.45 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'sine-counter',
    index: '40',
    row: 7,
    col: 4,
    label: 'SINE COUNTER',
    titleZh: '反相正弦丝带',
    category: 'cosmos',
    summary: '沿镜像双频正弦曲线反向游弋的流光彗星，与首行第 04 格构成上下遥望的光轨对位。',
    cycleSeconds: 2.3,
    create,
  });
}(window));
