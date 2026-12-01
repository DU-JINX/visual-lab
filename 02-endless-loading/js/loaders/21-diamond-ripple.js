/**
 * Loader 21 (R4C3) — DIAMOND RIPPLE（同心菱形波纹）
 * 中心微菱形向外层层扩散三道 45° 旋转正方形波纹，中段染上温暖珊瑚光晕并在外沿消隐。
 */
(function registerLoader21(globalScope) {
  'use strict';

  /**
   * 创建 21 DIAMOND RIPPLE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const ringCount = 3;
    const cycle = 2.5;

    // 1. 初始化三层旋转 45° 的正方形波纹与中心实心小菱形
    const svg = U.createRootSvg(container, '21 DIAMOND RIPPLE');
    const diamonds = [];
    for (let i = 0; i < ringCount; i += 1) {
      diamonds.push(U.createEl('rect', {
        transform: 'rotate(45 60 60)',
        rx: 1.0,
      }, svg));
    }
    const coreHalo = U.createEl('rect', {
      x: 55.5,
      y: 55.5,
      width: 9,
      height: 9,
      rx: 1.5,
      transform: 'rotate(45 60 60)',
    }, svg);
    const coreDiamond = U.createEl('rect', {
      x: 57.4,
      y: 57.4,
      width: 5.2,
      height: 5.2,
      rx: 0.8,
      transform: 'rotate(45 60 60)',
    }, svg);

    /**
     * 渲染单帧同心菱形向外扩散。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const base = elapsed / cycle + 0.35;

      // 2. 计算三道菱形波纹的边长扩张、线宽衰减与珊瑚色温
      for (let i = 0; i < ringCount; i += 1) {
        const p = U.mod(base + i / ringCount, 1);
        const side = U.lerp(6.5, 36.5, U.easeOutCubic(p));
        const alpha = Math.sin(p * Math.PI) * (1 - p * 0.3);
        const warm = Math.sin(p * Math.PI) * 0.78;

        U.setAttrs(diamonds[i], {
          x: (60 - side / 2).toFixed(2),
          y: (60 - side / 2).toFixed(2),
          width: side.toFixed(2),
          height: side.toFixed(2),
          stroke: U.lerpColor(P.ink, P.accent, warm),
          'stroke-width': U.lerp(1.75, 0.9, p).toFixed(2),
          'stroke-opacity': U.clamp(alpha * 0.92, 0.04, 0.92).toFixed(3),
        });
      }

      // 3. 更新中心脉冲菱形核
      const pulse = 0.5 + 0.5 * Math.sin(base * Math.PI * 2 * ringCount);
      U.setAttrs(coreHalo, {
        fill: P.accent,
        'fill-opacity': (P.glowAlpha * (0.65 + 0.55 * pulse)).toFixed(3),
      });
      U.setAttrs(coreDiamond, {
        fill: U.lerpColor(P.ink, P.accentHot, 0.65 + 0.35 * pulse),
      });
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'diamond-ripple',
    index: '21',
    row: 4,
    col: 3,
    label: 'DIAMOND RIPPLE',
    titleZh: '同心菱形波纹',
    category: 'mandala',
    summary: '45° 旋转的中心晶核向外连续辐射三层精细菱形框，随扩散距离呈现珊瑚橙渐变与淡出。',
    cycleSeconds: 2.5,
    create,
  });
}(window));
