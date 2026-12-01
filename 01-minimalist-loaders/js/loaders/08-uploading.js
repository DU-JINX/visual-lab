/**
 * Loader 08 — UPLOADING（无尽阶梯攀升）
 * 45° 斜向阶梯如传送带般向左下方持续滑移并在两端柔和淡出，橘色圆点配合挤压拉伸逐级向上跃升。
 */
(function registerUploadingLoader(globalScope) {
  'use strict';

  /**
   * 创建 08 UPLOADING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const stepW = 10.5;
    const stepH = 8.4;
    const originX = 54.75;
    const originY = 58;
    const dotR = TOKENS.dotRadius;
    const cycle = 0.64;

    // 1. 创建斜向两头淡出渐变，让阶梯在左下退出与右上浮现时无缝过渡
    const svg = U.createRootSvg(container, '08 UPLOADING Loader');
    const defs = U.createEl('defs', {}, svg);
    const gradId = U.nextUid('stairs-fade');
    const grad = U.createEl('linearGradient', {
      id: gradId,
      gradientUnits: 'userSpaceOnUse',
      x1: 28,
      y1: 82,
      x2: 92,
      y2: 30,
    }, defs);
    U.createEl('stop', { offset: '0%', 'stop-color': TOKENS.ink, 'stop-opacity': '0' }, grad);
    U.createEl('stop', { offset: '18%', 'stop-color': TOKENS.ink, 'stop-opacity': '1' }, grad);
    U.createEl('stop', { offset: '82%', 'stop-color': TOKENS.ink, 'stop-opacity': '1' }, grad);
    U.createEl('stop', { offset: '100%', 'stop-color': TOKENS.ink, 'stop-opacity': '0' }, grad);

    const stairsPath = U.createEl('path', {
      stroke: `url(#${gradId})`,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const ball = U.createEl('ellipse', {
      cx: 60,
      cy: 54,
      rx: dotR,
      ry: dotR,
      fill: TOKENS.accent,
    }, svg);

    /**
     * 根据累计时间更新无尽阶梯位置与圆点逐级跃升姿态。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const u = U.mod(elapsed / cycle, 1);

      // 2. 阶梯整体随 u 平滑向左下方移动 1 级台阶，循环时与下一级完美重合
      const shiftX = -stepW * u;
      const shiftY = stepH * u;
      const pts = [];
      for (let k = -4; k <= 4; k += 1) {
        const treadLeftX = originX + k * stepW + shiftX;
        const treadY = originY - k * stepH + shiftY;
        pts.push({ x: treadLeftX, y: treadY });
        pts.push({ x: treadLeftX + stepW, y: treadY });
      }
      stairsPath.setAttribute('d', U.pointsToPath(pts, false));

      // 3. 橘色圆点：先在当前台阶短暂蓄力挤压，再沿抛物线跃上下一级台阶中心
      const landStart = 0.88;
      const launchEnd = 0.18;
      let bx;
      let by;
      let sx = 1;
      let sy = 1;

      if (u < launchEnd) {
        // 蓄力停顿，随台阶一起微移并产生横向压扁
        const p = u / launchEnd;
        const squash = Math.sin(p * Math.PI);
        sx = 1 + 0.22 * squash;
        sy = 1 - 0.22 * squash;
        bx = originX + stepW * 0.5 + shiftX;
        by = originY + shiftY - dotR * sy - 1.2;
      } else if (u < landStart) {
        // 抛物线腾跃：从当前台阶起跳至下一级台阶(k=1)中点
        const hopU = (u - launchEnd) / (landStart - launchEnd);
        const startX = originX + stepW * 0.5 - stepW * launchEnd;
        const startY = originY + stepH * launchEnd - dotR - 1.2;
        const endX = originX + stepW * 1.5 - stepW * landStart;
        const endY = originY - stepH + stepH * landStart - dotR - 1.2;

        bx = U.lerp(startX, endX, hopU);
        by = U.lerp(startY, endY, hopU) - 13.5 * 4 * hopU * (1 - hopU);

        // 起跳初期略微纵向拉长，还原原视频弹跳动感
        const stretch = hopU < 0.28 ? Math.sin((hopU / 0.28) * Math.PI) * 0.20 : 0;
        sx = 1 - stretch;
        sy = 1 + stretch;
      } else {
        // 落点缓冲：稳稳落在 k=1 台阶中点（即下一循环的 k=0 台阶）
        const p = (u - landStart) / (1 - landStart);
        const squash = Math.sin(p * Math.PI) * 0.18;
        sx = 1 + squash;
        sy = 1 - squash;
        bx = originX + stepW * 1.5 + shiftX;
        by = originY - stepH + shiftY - dotR * sy - 1.2;
      }

      U.setAttrs(ball, {
        cx: bx.toFixed(2),
        cy: by.toFixed(2),
        rx: (dotR * sx).toFixed(2),
        ry: (dotR * sy).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'uploading',
    index: '08',
    label: 'UPLOADING',
    titleZh: '阶梯上传',
    summary: '斜向阶梯在两头渐隐遮罩中持续向左下滑行，朱橘圆点以挤压拉伸的弹性抛物线逐级向上攀登。',
    cycleSeconds: 0.64,
    create,
  });
}(window));
