/**
 * Loader 26 (R5C2) — ROSETTE MANDALA（莲座粒子曼陀罗）
 * 中心核与三层错位同心圆环共 37 颗微珠差速逆转，径向呼吸间由内向外涌动珊瑚橙光浪。
 */
(function registerLoader26(globalScope) {
  'use strict';

  /**
   * 创建 26 ROSETTE MANDALA 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const layers = [
      { count: 1, baseR: 0, dir: 0 },
      { count: 8, baseR: 7.8, dir: 1 },
      { count: 12, baseR: 14.8, dir: -0.75 },
      { count: 16, baseR: 21.8, dir: 0.5 },
    ];
    const cycle = 2.8;

    // 1. 按同心层预创建全部 37 颗微珠节点
    const svg = U.createRootSvg(container, '26 ROSETTE MANDALA');
    const items = [];
    for (let l = 0; l < layers.length; l += 1) {
      const layer = layers[l];
      for (let i = 0; i < layer.count; i += 1) {
        items.push({
          layerIdx: l,
          idx: i,
          count: layer.count,
          baseR: layer.baseR,
          dir: layer.dir,
          el: U.createEl('circle', { r: 1.5 }, svg),
        });
      }
    }

    /**
     * 渲染单帧曼陀罗径向呼吸与色彩脉冲。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2;

      // 2. 逐层更新极径伸缩、旋转角与向外传播的珊瑚橙波峰
      for (let k = 0; k < items.length; k += 1) {
        const it = items[k];
        const radialWave = 0.5 + 0.5 * Math.sin(w - it.layerIdx * 0.85);
        const rScale = it.layerIdx === 0 ? 0 : it.baseR * U.lerp(0.84, 1.1, radialWave);
        const angle = (it.idx / it.count) * Math.PI * 2 + elapsed * 0.52 * it.dir + (it.layerIdx % 2) * 0.2;
        const dotR = it.layerIdx === 0
          ? U.lerp(1.8, 2.5, radialWave)
          : U.lerp(1.05, 2.05, radialWave);

        U.setAttrs(it.el, {
          cx: (60 + rScale * Math.cos(angle)).toFixed(2),
          cy: (60 + rScale * Math.sin(angle)).toFixed(2),
          r: dotR.toFixed(2),
          fill: U.lerpColor(P.ink, P.accentHot, Math.pow(radialWave, 1.5) * 0.92),
          'fill-opacity': U.lerp(0.45, 1.0, radialWave).toFixed(2),
        });
      }
    }

    return { render };
  }

  globalScope.EndlessRegistry.register({
    id: 'rosette-mandala',
    index: '26',
    row: 5,
    col: 2,
    label: 'ROSETTE MANDALA',
    titleZh: '莲座粒子曼陀罗',
    category: 'mandala',
    summary: '三十七颗精细圆珠排布为四阶莲座圆阵，内外环反向微旋并随径向波浪舒展珊瑚色涟漪。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
