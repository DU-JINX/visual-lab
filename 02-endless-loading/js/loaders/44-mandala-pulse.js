/**
 * Loader 44 (R8C2) — MANDALA PULSE（旋星呼吸圆阵）
 * 四层共 37 颗微珠组成的精细曼陀罗圆阵，与第 26、34 格呈三拍相位差接力呼吸。
 */
(function registerLoader44(globalScope) {
  'use strict';

  /**
   * 创建 44 MANDALA PULSE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器实例
   */
  function create(container) {
    const U = window.EndlessUtils;
    const layers = [
      { count: 1, baseR: 0, dir: 0 },
      { count: 8, baseR: 7.8, dir: 0.9 },
      { count: 12, baseR: 14.8, dir: -0.7 },
      { count: 16, baseR: 21.8, dir: 0.45 },
    ];
    const cycle = 2.8;

    // 1. 预创建 37 颗圆珠
    const svg = U.createRootSvg(container, '44 MANDALA PULSE');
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
     * 渲染单帧三拍错相曼陀罗呼吸。
     *
     * @param {number} elapsed - 累计时间（秒）
     * @returns {void}
     */
    function render(elapsed) {
      const P = U.getPalette();
      const w = (elapsed / cycle) * Math.PI * 2 + 4.25;

      // 2. 逐层更新极径呼吸与珊瑚色波峰
      for (let k = 0; k < items.length; k += 1) {
        const it = items[k];
        const radialWave = 0.5 + 0.5 * Math.sin(w - it.layerIdx * 0.85);
        const rScale = it.layerIdx === 0 ? 0 : it.baseR * U.lerp(0.84, 1.1, radialWave);
        const angle = (it.idx / it.count) * Math.PI * 2 + elapsed * 0.52 * it.dir + 0.35;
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
    id: 'mandala-pulse',
    index: '44',
    row: 8,
    col: 2,
    label: 'MANDALA PULSE',
    titleZh: '旋星呼吸圆阵',
    category: 'mandala',
    summary: '在纵向第 2 列承接前两处星盘的径向脉冲，三十七颗圆珠差速旋动如精密星图。',
    cycleSeconds: 2.8,
    create,
  });
}(window));
