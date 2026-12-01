/**
 * Loader 04 (R1C4) — SINE COMET（正弦流光彗星）
 * 水平柔顺 S 形流线上，发光彗核左右丝滑游弋并拖曳渐变珊瑚橙丝带尾巴。
 */
(function registerLoader04(globalScope) {
  'use strict';

  /**
   * 创建 04 SINE COMET 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.3;
    const trailSteps = 16;

    // 1. 初始化暗色背景引导曲线与前景渐变彗星
    const svg = U.createRootSvg(container, '04 SINE COMET');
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
        y: 60 + 8.8 * Math.sin(a * 2),
      });
    }
    const guidePath = U.pointsToPath(guidePts, true);

    /**
     * 计算指定时刻在水平扭曲波带上的彗星坐标。
     *
     * @param {number} t - 时间（秒）
     * @returns {{x: number, y: number}} 采样点坐标
     */
    function pointAt(t) {
      const a = (t / cycle) * Math.PI * 2 + 0.4;
      return {
        x: 60 + 22 * Math.sin(a),
        y: 60 + 8.8 * Math.sin(a * 2),
      };
    }

    /**
     * 渲染单帧正弦波带与流光彗星。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();

      // 2. 采样连续时间片上的轨迹点列
      const pts = [];
      for (let i = 0; i <= trailSteps; i += 1) {
        pts.push(pointAt(elapsed - i * 0.022));
      }

      // 3. 更新幽灵参考轨与彗星渲染
      U.setAttrs(guide, { d: guidePath, stroke: P.track, 'stroke-opacity': '0.52' });
      U.renderComet(comet, pts, P, { headRadius: 2.9, headWidth: 3.7, tailWidth: 0.45 });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'sine-comet',
    index: '04',
    row: 1,
    col: 4,
    label: 'SINE COMET',
    titleZh: '正弦流光彗星',
    category: 'cosmos',
    summary: '沿水平双频正弦曲线往复穿梭的光点彗星，头部高光凝练、尾部呈珊瑚丝带柔和消散。',
    cycleSeconds: 2.3,
    create,
  });
}(window));
