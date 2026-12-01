/**
 * Loader 05 — ROTOR（旋翼伸缩指针）
 * 极细浅银圆框内，居中对称碳黑指针一边顺时针匀速旋转，一边按非整比频率呼吸伸缩臂长。
 */
(function registerRotorLoader(globalScope) {
  'use strict';

  /**
   * 创建 05 ROTOR 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const ringRadius = 24.5;
    const spinCycle = 2.4;
    const breathCycle = 0.8;

    // 1. 初始化外圈极细表盘与中心对称旋翼短杆
    const svg = U.createRootSvg(container, '05 ROTOR Loader');
    U.createEl('circle', {
      cx,
      cy,
      r: ringRadius,
      stroke: TOKENS.track,
      'stroke-width': 1.45,
    }, svg);

    const rotorBar = U.createEl('line', {
      x1: cx,
      y1: cy - 12,
      x2: cx,
      y2: cy + 12,
      stroke: TOKENS.ink,
      'stroke-width': 2.55,
      'stroke-linecap': 'round',
    }, svg);

    /**
     * 根据累计时间更新指针旋转角与对称半臂长。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 旋转周期 2.4s 与伸缩周期 0.8s 形成三叶进动，峰值依次扫过表盘不同方位
      const angle = (Math.PI * 2 * elapsed) / spinCycle + 0.55;
      const breathWave = 0.5 - 0.5 * Math.cos((Math.PI * 2 * elapsed) / breathCycle);
      const halfLen = U.lerp(4.8, 21.4, U.easeInOutSine(breathWave));

      const dx = halfLen * Math.cos(angle);
      const dy = halfLen * Math.sin(angle);

      // 3. 更新对称线段两端坐标
      U.setAttrs(rotorBar, {
        x1: (cx - dx).toFixed(2),
        y1: (cy - dy).toFixed(2),
        x2: (cx + dx).toFixed(2),
        y2: (cy + dy).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'rotor',
    index: '05',
    label: 'ROTOR',
    titleZh: '旋翼伸缩指针',
    summary: '居中对称的碳黑旋翼在浅灰圆环内连续旋转，同时臂长在短核与满径之间周期呼吸，形成三叶对称扫掠节律。',
    cycleSeconds: 2.4,
    create,
  });
}(window));
