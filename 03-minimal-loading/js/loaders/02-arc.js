/**
 * Loader 02 — ARC（呼吸羽化圆弧）
 * 圆形浅灰轨道上，顺时针追逐圆弧在近满环与短弧之间呼吸伸缩，尾端带有细腻灰度渐变羽化。
 */
(function registerArcLoader(globalScope) {
  'use strict';

  /**
   * 创建 02 ARC 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const radius = 23.5;
    const cycle = 2.1;
    const featherCount = 10;

    // 1. 构建圆形底轨、尾端羽化分段组与前段实黑主弧
    const svg = U.createRootSvg(container, '02 ARC Loader');
    U.createEl('circle', {
      cx,
      cy,
      r: radius,
      stroke: TOKENS.track,
      'stroke-width': 2.25,
    }, svg);

    const featherSegments = [];
    for (let i = 0; i < featherCount; i += 1) {
      const ratio = (i + 1) / featherCount;
      const seg = U.createEl('path', {
        stroke: U.lerpColor(TOKENS.track, TOKENS.ink, Math.pow(ratio, 1.25)),
        'stroke-width': 2.35,
        'stroke-linecap': 'round',
      }, svg);
      featherSegments.push(seg);
    }

    const solidHeadArc = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': 2.4,
      'stroke-linecap': 'round',
    }, svg);

    /**
     * 根据累计时间渲染当前帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 通过双缓动包络计算大幅呼吸弧长（42° ~ 305°）与连续顺时针旋转角
      const p = U.mod(elapsed, cycle) / cycle;
      const turnIndex = Math.floor(elapsed / cycle);
      const growEnv = p < 0.5
        ? U.easeInOutCubic(p * 2)
        : 1 - U.easeInOutCubic((p - 0.5) * 2);

      const span = U.lerp(0.74, 5.32, growEnv);
      const baseSpin = (turnIndex + p) * Math.PI * 2 + (1 - growEnv) * 1.65;
      const head = -Math.PI / 2 + baseSpin;
      const tail = head - span;

      // 3. 将尾端前 34% 拆分为平滑灰度羽化段，后 66% 绘制为锐利实心黑弧
      const featherSpan = span * 0.34;
      const featherEnd = tail + featherSpan;
      for (let i = 0; i < featherCount; i += 1) {
        const a0 = tail + (featherSpan * i) / featherCount;
        const a1 = tail + (featherSpan * (i + 1.08)) / featherCount;
        featherSegments[i].setAttribute('d', U.describeArc(cx, cy, radius, a0, a1));
      }

      solidHeadArc.setAttribute('d', U.describeArc(cx, cy, radius, featherEnd, head));
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'arc',
    index: '02',
    label: 'ARC',
    titleZh: '呼吸羽化圆弧',
    summary: '黑色圆弧沿浅灰圆环顺时针追逐，弧长在 42° 至 305° 间大幅呼吸收放，尾部经多级色阶平滑消隐入底轨。',
    cycleSeconds: 2.1,
    create,
  });
}(window));
