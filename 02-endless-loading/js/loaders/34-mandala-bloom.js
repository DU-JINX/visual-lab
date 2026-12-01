/**
 * Loader 34 (R6C4) — MANDALA BLOOM（向心绽放星盘）
 * 37 颗同心微珠呈螺旋花瓣排布，与第 26 格保持反相向心收束与绽放节奏。
 */
(function registerLoader34(globalScope) {
  'use strict';

  /**
   * 创建 34 MANDALA BLOOM 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const layers = [
      { count: 1, baseR: 0, dir: 0 },
      { count: 8, baseR: 7.8, dir: -1 },
      { count: 12, baseR: 14.8, dir: 0.8 },
      { count: 16, baseR: 21.8, dir: -0.55 },
    ];
    const cycle = 2.8;

    // 1. 预创建四层共 37 颗粒子
    const svg = U.createRootSvg(container, '34 MANDALA BLOOM');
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
     * 渲染单帧向心/离心花盘呼吸。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 2.3;

      // 2. 更新各层旋转、极径缩放与色温波
      for (let k = 0; k < items.length; k += 1) {
        const it = items[k];
        const radialWave = 0.5 + 0.5 * Math.sin(w + it.layerIdx * 0.85);
        const rScale = it.layerIdx === 0 ? 0 : it.baseR * U.lerp(0.84, 1.1, radialWave);
        const angle = (it.idx / it.count) * Math.PI * 2 + elapsed * 0.52 * it.dir;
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
    id: 'mandala-bloom',
    index: '34',
    row: 6,
    col: 4,
    label: 'MANDALA BLOOM',
    titleZh: '向心绽放星盘',
    category: 'mandala',
    summary: '外环向内收拢汇聚珊瑚光波、内环差速逆旋的精密星盘，与第 26 格形成呼吸对位。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
