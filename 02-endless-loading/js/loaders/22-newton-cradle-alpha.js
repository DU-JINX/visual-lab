/**
 * Loader 22 (R4C4) — NEWTON CRADLE I（五球牛顿摆 · 甲）
 * 水平顶梁悬挂 5 颗等距圆球，左右两端外球交替高高荡起并传递动量，撞击瞬间激起珊瑚冲击波。
 */
(function registerLoader22(globalScope) {
  'use strict';

  /**
   * 创建 22 NEWTON CRADLE I 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const count = 5;
    const r = 2.65;
    const spacing = r * 2.08;
    const topY = 43;
    const stringLen = 22.5;
    const startX = 60 - ((count - 1) * spacing) / 2;
    const cycle = 1.9;

    // 1. 初始化顶部横梁、5 根悬线与 5 颗发光摆球
    const svg = U.createRootSvg(container, '22 NEWTON CRADLE I');
    const bar = U.createEl('line', {
      x1: (startX - 5).toFixed(2),
      y1: topY,
      x2: (startX + (count - 1) * spacing + 5).toFixed(2),
      y2: topY,
      'stroke-width': 1.35,
      'stroke-linecap': 'round',
    }, svg);
    const strings = [];
    const balls = [];
    for (let i = 0; i < count; i += 1) {
      const px = startX + i * spacing;
      strings.push(U.createEl('line', {
        x1: px.toFixed(2),
        y1: topY,
        'stroke-width': 1.05,
      }, svg));
      balls.push(U.createGlowDot(svg, r));
    }

    /**
     * 渲染单帧五球动量传递与撞击色温传导。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const s = Math.sin((elapsed / cycle) * Math.PI * 2 + 0.45);
      const maxAng = 0.64;
      const impact = Math.pow(Math.max(0, 1 - Math.abs(s) * 3.2), 1.6);

      U.setAttrs(bar, { stroke: P.inkSoft, 'stroke-opacity': '0.72' });

      // 2. 左外球在负半周摆起，右外球在正半周摆起，中间三球在碰撞瞬时微震传能
      for (let i = 0; i < count; i += 1) {
        const px = startX + i * spacing;
        let ang = 0;
        if (i === 0 && s < 0) {
          ang = s * maxAng;
        } else if (i === count - 1 && s > 0) {
          ang = s * maxAng;
        } else {
          ang = s * 0.025;
        }

        const bx = px + stringLen * Math.sin(ang);
        const by = topY + stringLen * Math.cos(ang);

        U.setAttrs(strings[i], {
          x2: bx.toFixed(2),
          y2: (by - r * 0.7).toFixed(2),
          stroke: P.track,
          'stroke-opacity': '0.92',
        });

        const swingAmt = Math.abs(ang) / maxAng;
        const heat = U.clamp(swingAmt * 0.95 + impact * 0.75, 0, 1);
        U.renderGlowDot(
          balls[i],
          bx,
          by,
          r,
          U.lerpColor(P.ink, P.accentHot, heat),
          P.accent,
          P.glowAlpha * (0.25 + 0.95 * heat),
          1
        );
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'newton-cradle-alpha',
    index: '22',
    row: 4,
    col: 4,
    label: 'NEWTON CRADLE I',
    titleZh: '五球牛顿摆 · 甲',
    category: 'physics',
    summary: '五颗细线悬挂的精密微球遵守动量守恒交替弹起，碰撞瞬间沿球列闪过温暖珊瑚能量脉冲。',
    cycleSeconds: 1.9,
    create,
  });
}(window));
