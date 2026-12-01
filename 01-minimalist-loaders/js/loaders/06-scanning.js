/**
 * Loader 06 — SCANNING（表盘雷达扫描）
 * 四向刻度浅灰圆盘内，黑色指针顺时针匀速扫描；每次扫过右上角橘色目标点时触发脉冲高亮。
 */
(function registerScanningLoader(globalScope) {
  'use strict';

  /**
   * 创建 06 SCANNING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const radius = 23;
    const cycle = 1.9;
    const targetAngle = -0.82;
    const targetDist = 11.8;

    // 1. 绘制外环与 12 / 3 / 6 / 9 点四个极简内刻度
    const svg = U.createRootSvg(container, '06 SCANNING Loader');
    U.createEl('circle', {
      cx,
      cy,
      r: radius,
      stroke: TOKENS.track,
      'stroke-width': TOKENS.trackWidth,
    }, svg);

    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2;
      U.createEl('line', {
        x1: (cx + (radius - 4.4) * Math.cos(a)).toFixed(2),
        y1: (cy + (radius - 4.4) * Math.sin(a)).toFixed(2),
        x2: (cx + (radius - 0.8) * Math.cos(a)).toFixed(2),
        y2: (cy + (radius - 0.8) * Math.sin(a)).toFixed(2),
        stroke: TOKENS.track,
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
      }, svg);
    }

    // 2. 创建旋转雷达指针与目标探测橘点（及极细脉冲回波）
    const hand = U.createEl('line', {
      x1: cx,
      y1: cy,
      x2: cx,
      y2: cy - radius + 1.5,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const targetX = cx + targetDist * Math.cos(targetAngle);
    const targetY = cy + targetDist * Math.sin(targetAngle);

    const blip = U.createEl('circle', {
      cx: targetX.toFixed(2),
      cy: targetY.toFixed(2),
      r: 3.4,
      fill: TOKENS.accent,
    }, svg);

    /**
     * 根据累计时间更新扫描指针角度与目标点余晖脉冲。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 3. 顺时针连续扫掠并计算指针越过目标点后的角度滞后量
      const sweepAngle = -Math.PI / 2 + (elapsed / cycle) * Math.PI * 2;
      U.setAttrs(hand, {
        x2: (cx + (radius - 1.4) * Math.cos(sweepAngle)).toFixed(2),
        y2: (cy + (radius - 1.4) * Math.sin(sweepAngle)).toFixed(2),
      });

      const lagRad = U.mod(sweepAngle - targetAngle, Math.PI * 2);
      const pingIntensity = Math.exp(-lagRad * 2.1);
      const blipRadius = U.lerp(3.2, 5.2, pingIntensity);
      const blipOpacity = U.lerp(0.55, 1.0, pingIntensity);

      U.setAttrs(blip, {
        r: blipRadius.toFixed(2),
        'fill-opacity': blipOpacity.toFixed(3),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'scanning',
    index: '06',
    label: 'SCANNING',
    titleZh: '雷达扫描',
    summary: '极简四刻度圆盘内黑色扫描指针顺时针匀速旋转，每当扫过内部朱橘目标点即触发一次高亮胀大余晖。',
    cycleSeconds: 1.9,
    create,
  });
}(window));
