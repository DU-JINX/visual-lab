/**
 * Loader 14 (R3C2) — SYMMETRIC EQ（中轴对称声波）
 * 7 根居中对齐的圆头竖条随水平行波上下对称伸缩，波谷微粒与波峰过渡处泛起珊瑚暖光。
 */
(function registerLoader14(globalScope) {
  'use strict';

  /**
   * 创建 14 SYMMETRIC EQ 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const barCount = 7;
    const spacing = 5.8;
    const startX = 60 - ((barCount - 1) * spacing) / 2;
    const cycle = 2.2;

    // 1. 预创建 7 根圆头对称竖线
    const svg = U.createRootSvg(container, '14 SYMMETRIC EQ');
    const bars = [];
    for (let i = 0; i < barCount; i += 1) {
      const x = startX + i * spacing;
      bars.push(U.createEl('line', {
        x1: x.toFixed(2),
        x2: x.toFixed(2),
        'stroke-width': 2.65,
        'stroke-linecap': 'round',
      }, svg));
    }

    /**
     * 渲染单帧对称频谱柱高度与珊瑚橙色相波。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 用包络正弦行波计算每根竖条的半高与暖色权重
      for (let i = 0; i < barCount; i += 1) {
        const norm = (i - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const envelope = 1 - 0.22 * norm * norm;
        const wave = 0.5 + 0.5 * Math.sin(w - i * 0.68);
        const halfH = U.lerp(1.2, 18.5 * envelope, U.easeInOutSine(wave));
        const warmMix = Math.pow(1 - Math.abs(wave - 0.45) * 1.6, 2) * 0.78;

        U.setAttrs(bars[i], {
          y1: (60 - halfH).toFixed(2),
          y2: (60 + halfH).toFixed(2),
          stroke: U.lerpColor(P.ink, P.accent, U.clamp(warmMix, 0, 1)),
          'stroke-opacity': U.lerp(0.68, 1.0, wave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'symmetric-eq',
    index: '14',
    row: 3,
    col: 2,
    label: 'SYMMETRIC EQ',
    titleZh: '中轴对称声波',
    category: 'waves',
    summary: '七根圆头声波柱沿水平中轴上下镜像呼吸，正弦行波横扫时交替勾勒梭形与阶梯轮廓。',
    cycleSeconds: 2.2,
    create,
  });
}(window));
