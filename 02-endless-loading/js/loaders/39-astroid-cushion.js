/**
 * Loader 39 (R7C3) — ASTROID CUSHION（星形抱枕流变）
 * 四顶点二次贝塞尔闭合曲线在内凹四角星芒（Astroid）与微凹抱枕方框间呼吸变形，内悬微粒。
 */
(function registerLoader39(globalScope) {
  'use strict';

  /**
   * 创建 39 ASTROID CUSHION 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const cycle = 2.8;

    // 1. 初始化四角曲线柔和光晕、主描边与内腔微粒
    const svg = U.createRootSvg(container, '39 ASTROID CUSHION');
    const shapeGlow = U.createEl('path', {
      'stroke-width': 4.6,
      'stroke-linejoin': 'round',
    }, svg);
    const shapeStroke = U.createEl('path', {
      'stroke-width': 1.8,
      'stroke-linejoin': 'round',
    }, svg);
    const innerDot = U.createGlowDot(svg, 1.85);

    /**
     * 渲染单帧贝塞尔内凹曲率振荡与慢速旋转。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 控制点向圆心收缩时化为锐利四角星，向外舒展时化为微凹抱枕方框
      const pinch = 0.5 - 0.5 * Math.cos(w + 0.6);
      const outerR = U.lerp(22.5, 25.0, pinch);
      const ctrlR = U.lerp(14.2, 4.2, U.easeInOutSine(pinch));
      const rot = (elapsed / (cycle * 4)) * Math.PI * 2 + 0.12;

      const corners = [];
      const ctrls = [];
      for (let i = 0; i < 4; i += 1) {
        const ca = rot + (i * Math.PI) / 2 - Math.PI / 4 + pinch * 0.55;
        const ma = ca + Math.PI / 4;
        corners.push({
          x: 60 + outerR * Math.cos(ca),
          y: 60 + outerR * Math.sin(ca),
        });
        ctrls.push({
          x: 60 + ctrlR * Math.cos(ma),
          y: 60 + ctrlR * Math.sin(ma),
        });
      }

      let d = `M ${corners[0].x.toFixed(2)} ${corners[0].y.toFixed(2)}`;
      for (let i = 0; i < 4; i += 1) {
        const next = corners[(i + 1) % 4];
        const ctrl = ctrls[i];
        d += ` Q ${ctrl.x.toFixed(2)} ${ctrl.y.toFixed(2)} ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
      }
      d += ' Z';

      // 3. 在内凹四角星极值处点亮珊瑚色描边与微粒
      U.setAttrs(shapeGlow, {
        d,
        stroke: P.accent,
        'stroke-opacity': (pinch * P.glowAlpha * 0.92).toFixed(3),
      });
      U.setAttrs(shapeStroke, {
        d,
        stroke: U.lerpColor(P.ink, P.accent, pinch * 0.9),
      });

      const dotAng = -w + 0.8;
      const dotDist = U.lerp(5.8, 1.5, pinch);
      U.renderGlowDot(
        innerDot,
        60 + dotDist * Math.cos(dotAng),
        60 + dotDist * Math.sin(dotAng),
        1.75,
        U.lerpColor(P.ink, P.accentHot, 0.5 + 0.5 * pinch),
        P.accent,
        P.glowAlpha * 0.75,
        0.92
      );
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'astroid-cushion',
    index: '39',
    row: 7,
    col: 3,
    label: 'ASTROID CUSHION',
    titleZh: '星芒抱枕流变',
    category: 'polyhedra',
    summary: '四条二次贝塞尔边在微凹方垫与锐利内凹四角星芒之间连续张弛，星芒收束时泛起珊瑚流光。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
