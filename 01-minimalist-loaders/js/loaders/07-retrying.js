/**
 * Loader 07 — RETRYING（弹性蹦床重试）
 * 底部带折角支脚的水平横杆如同微型蹦床：橘色圆点坠落压弯横杆并轻微压缩，随后被弹性回弹再次抛向空中。
 */
(function registerRetryingLoader(globalScope) {
  'use strict';

  /**
   * 创建 07 RETRYING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const barY = 71;
    const leftX = 38;
    const rightX = 82;
    const legH = 5.5;
    const dotR = TOKENS.dotRadius;
    const cycle = 1.28;

    // 1. 构建带两端短支脚的弹性横杆路径与支持形变的橘色椭圆球
    const svg = U.createRootSvg(container, '07 RETRYING Loader');
    const barPath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const ball = U.createEl('ellipse', {
      cx,
      cy: 42,
      rx: dotR,
      ry: dotR,
      fill: TOKENS.accent,
    }, svg);

    /**
     * 根据累计时间计算蹦床形变与小球抛物线高度。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const u = U.mod(elapsed / cycle, 1);
      const contactEnd = 0.28;

      let barMidDip = 0;
      let ballY = barY - dotR - 1;
      let scaleX = 1;
      let scaleY = 1;

      // 2. 接触压缩阶段：小球将横杆下压成凹弧，同时产生微幅横向挤压
      if (u < contactEnd) {
        const p = u / contactEnd;
        const press = Math.sin(p * Math.PI);
        barMidDip = 9.5 * press;
        scaleX = 1 + 0.22 * press;
        scaleY = 1 - 0.22 * press;
        ballY = barY + barMidDip - dotR * scaleY - 1.2;
      } else {
        // 3. 腾空抛物线阶段：横杆带阻尼上弹微震，小球沿重力抛物线升至顶点再坠落
        const airU = (u - contactEnd) / (1 - contactEnd);
        const airHeight = 31 * 4 * airU * (1 - airU);
        barMidDip = -3.0 * Math.exp(-airU * 8.5) * Math.sin(airU * 19);

        // 起跳瞬间与触网前瞬间呈现轻度纵向拉伸，增强物理弹性观感
        const stretch = airU < 0.14
          ? Math.sin((airU / 0.14) * Math.PI) * 0.16
          : airU > 0.86
            ? Math.sin(((airU - 0.86) / 0.14) * Math.PI) * 0.14
            : 0;
        scaleX = 1 - stretch;
        scaleY = 1 + stretch;
        ballY = (barY - dotR - 1.2) - airHeight;
      }

      // 4. 二次贝塞尔控制点设为 2 * barMidDip，保证曲线中点精准落在 barY + barMidDip
      const ctrlY = barY + barMidDip * 2;
      const d = `M ${leftX} ${barY + legH} L ${leftX} ${barY} Q ${cx} ${ctrlY.toFixed(2)} ${rightX} ${barY} L ${rightX} ${barY + legH}`;
      barPath.setAttribute('d', d);

      U.setAttrs(ball, {
        cx: cx.toFixed(2),
        cy: ballY.toFixed(2),
        rx: (dotR * scaleX).toFixed(2),
        ry: (dotR * scaleY).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'retrying',
    index: '07',
    label: 'RETRYING',
    titleZh: '弹性重试',
    summary: '橘色圆点下落压弯底部弹性支架横杆后借力弹起，横杆同步产生阻尼余震，直观表达反复尝试节奏。',
    cycleSeconds: 1.28,
    create,
  });
}(window));
