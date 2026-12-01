/**
 * Loader 06 — SLITS（三维光栅转鼓 / Zoetrope Slits）
 * 14 条竖直狭缝栅片沿透明三维圆柱表面匀速旋转，前后层逆向交错并随余弦透视改变条宽与景深明暗。
 */
(function registerSlitsLoader(globalScope) {
  'use strict';

  /**
   * 创建 06 SLITS 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const slatCount = 14;
    const drumRadius = 27.5;
    const baseHalfHeight = 11.5;
    const drumCycle = 3.5;

    // 1. 初始化 SVG 容器与 14 个栅条节点
    const svg = U.createRootSvg(container, '06 SLITS Loader');
    const drumGroup = U.createEl('g', {}, svg);
    const slats = [];

    for (let i = 0; i < slatCount; i += 1) {
      const rectEl = U.createEl('rect', {
        rx: 0.7,
        ry: 0.7,
      }, drumGroup);
      slats.push({ index: i, el: rectEl, z: 0 });
    }

    /**
     * 根据累计时间计算 14 根栅片的三维坐标、透视宽度与前后遮挡顺序。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 计算每根栅片在圆柱圆周上的方位角、横向投影与法向余弦景深
      const items = [];
      for (let i = 0; i < slatCount; i += 1) {
        const phi = Math.PI * 2 * (i / slatCount + elapsed / drumCycle);
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);

        const xCenter = cx + drumRadius * sinP;
        const barWidth = 0.65 + 2.55 * Math.abs(cosP);
        const halfH = baseHalfHeight + 0.65 * cosP;

        // 后半圈呈银灰半透，前半圈呈深碳实黑
        const depthTone = cosP >= 0
          ? U.lerpColor('#5C5C56', TOKENS.ink, Math.pow(cosP, 0.65))
          : U.lerpColor('#CECECA', '#9C9C96', Math.pow(-cosP, 0.75));

        items.push({
          slat: slats[i],
          z: cosP,
          x: xCenter - barWidth / 2,
          y: cy - halfH,
          width: barWidth,
          height: halfH * 2,
          fill: depthTone,
        });
      }

      // 3. 按 z 深度从远到近重排 DOM 顺序，实现精确三维走马灯遮挡
      items.sort((a, b) => a.z - b.z);
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        U.setAttrs(item.slat.el, {
          x: item.x.toFixed(2),
          y: item.y.toFixed(2),
          width: item.width.toFixed(2),
          height: item.height.toFixed(2),
          fill: item.fill,
        });
        drumGroup.appendChild(item.slat.el);
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'slits',
    index: '06',
    label: 'SLITS',
    titleZh: '三维光栅转鼓',
    summary: '走马灯（Zoetrope）光学圆筒结构：14 根竖直栅条沿透明圆柱旋转，前后景深交错逆行并随视角余弦产生自然宽窄透视。',
    cycleSeconds: 3.5,
    create,
  });
}(window));
