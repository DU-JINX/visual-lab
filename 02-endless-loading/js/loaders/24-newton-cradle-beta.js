/**
 * Loader 24 (R4C6) — NEWTON CRADLE II（五球牛顿摆 · 乙）
 * 与第 22 格呈 180° 镜像反相的五球牛顿摆，当左侧牛顿摆右球扬起时，本格左球恰好高高扬起形成对偶。
 */
(function registerLoader24(globalScope) {
  'use strict';

  /**
   * 创建 24 NEWTON CRADLE II 动效实例。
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

    // 1. 初始化顶梁、5 根悬线与 5 颗发光微球
    const svg = U.createRootSvg(container, '24 NEWTON CRADLE II');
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
     * 渲染单帧镜像反相五球牛顿摆。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const s = Math.sin((elapsed / cycle) * Math.PI * 2 + 0.45 + Math.PI);
      const maxAng = 0.64;
      const impact = Math.pow(Math.max(0, 1 - Math.abs(s) * 3.2), 1.6);

      U.setAttrs(bar, { stroke: P.inkSoft, 'stroke-opacity': '0.72' });

      // 2. 更新每颗摆球角度与碰撞能量传导色温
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
    id: 'newton-cradle-beta',
    index: '24',
    row: 4,
    col: 6,
    label: 'NEWTON CRADLE II',
    titleZh: '五球牛顿摆 · 乙',
    category: 'physics',
    summary: '与左侧第 22 格保持精确半周期反相呼应的五球碰撞摆，构建第 4 行对称的机械钟表感。',
    cycleSeconds: 1.9,
    create,
  });
}(window));
