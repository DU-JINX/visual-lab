/**
 * Loader 01 — SYNCING（同步圆环）
 * 浅灰圆形轨道上，黑色弧段在顺时针旋转中呼吸式伸缩，朱橘色圆点紧贴顺时针前沿领跑。
 */
(function registerSyncingLoader(globalScope) {
  'use strict';

  /**
   * 创建 01 SYNCING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const radius = 22.5;
    const cycle = 1.9;

    // 1. 初始化 SVG 根画布与三层视觉元素（轨道、动态黑弧、橘色前沿点）
    const svg = U.createRootSvg(container, '01 SYNCING Loader');
    U.createEl('circle', {
      cx,
      cy,
      r: radius,
      stroke: TOKENS.track,
      'stroke-width': TOKENS.trackWidth,
    }, svg);

    const activeArc = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const dot = U.createAccentDot(svg);

    /**
     * 计算指定周期相位下的前沿旋转角度（连续递增，快慢交替形成呼吸弧长）。
     *
     * @param {number} p - 连续周期相位（t / cycle）
     * @returns {number} 弧度值
     */
    function headAngleAt(p) {
      const whole = Math.floor(p);
      const frac = p - whole;
      return -Math.PI / 2 + Math.PI * 2 * (whole + 0.34 * frac + 0.66 * U.easeInOutCubic(frac));
    }

    /**
     * 根据当前累计时间渲染一帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 利用前沿与滞后相位差自然产生约 32°~155° 的动态伸缩弧长
      const phase = elapsed / cycle;
      const head = headAngleAt(phase);
      const tail = headAngleAt(phase - 0.25);

      // 3. 更新黑弧路径与前沿朱橘圆点坐标
      activeArc.setAttribute('d', U.describeArc(cx, cy, radius, tail, head));
      U.setAttrs(dot, {
        cx: (cx + radius * Math.cos(head)).toFixed(2),
        cy: (cy + radius * Math.sin(head)).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'syncing',
    index: '01',
    label: 'SYNCING',
    titleZh: '同步圆环',
    summary: '浅灰固定圆环轨道配合呼吸式伸缩黑色弧段，顺时针前沿由朱橘色圆点持续领跑，呈现经典瑞士极简同步节奏。',
    cycleSeconds: 1.9,
    create,
  });
}(window));
