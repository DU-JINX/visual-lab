/**
 * Loader 42 (R7C6) — NEWTON CRADLE III（五球牛顿摆 · 丙）
 * 第三处错拍相位（+120°）的五球碰撞摆，使矩阵右侧的机械动量传递呈现三拍追逐感。
 */
(function registerLoader42(globalScope) {
  'use strict';

  /**
   * 创建 42 NEWTON CRADLE III 动效实例。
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

    // 1. 初始化顶梁、5 根细悬线与 5 颗发光微球
    const svg = U.createRootSvg(container, '42 NEWTON CRADLE III');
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
     * 渲染单帧错拍五球碰撞摆。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const s = Math.sin((elapsed / cycle) * Math.PI * 2 + 2.35);
      const maxAng = 0.64;
      const impact = Math.pow(Math.max(0, 1 - Math.abs(s) * 3.2), 1.6);

      U.setAttrs(bar, { stroke: P.inkSoft, 'stroke-opacity': '0.72' });

      // 2. 计算外球摆角与撞击瞬时珊瑚热波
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
    id: 'newton-cradle-gamma',
    index: '42',
    row: 7,
    col: 6,
    label: 'NEWTON CRADLE III',
    titleZh: '五球牛顿摆 · 丙',
    category: 'physics',
    summary: '以三分之一周期差衔接到第 4 行的双牛顿摆之后，构成纵向节拍递进的动量交响。',
    cycleSeconds: 1.9,
    create,
  });
}(window));
