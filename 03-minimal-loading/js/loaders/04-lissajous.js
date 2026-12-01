/**
 * Loader 04 — LISSAJOUS（3:2 利萨如轨迹追踪）
 * 沿 x = A·sin(3θ), y = B·sin(2θ) 闭合谐振轨迹滑行的渐变彗尾与碳黑圆头。
 */
(function registerLissajousLoader(globalScope) {
  'use strict';

  /**
   * 创建 04 LISSAJOUS 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const ampX = 31;
    const ampY = 18;
    const cycle = 2.1;
    const tailSegments = 14;
    const tailAngularSpan = 1.05;

    /**
     * 计算 3:2 利萨如曲线在给定参数角处的坐标。
     *
     * @param {number} theta - 参数角（弧度）
     * @returns {{x: number, y: number}} 曲线点坐标
     */
    function curvePoint(theta) {
      return {
        x: cx + ampX * Math.sin(3 * theta),
        y: cy + ampY * Math.sin(2 * theta),
      };
    }

    // 1. 初始化闭合利萨如浅银底轨（180 点高精度采样）
    const svg = U.createRootSvg(container, '04 LISSAJOUS Loader');
    const trackPoints = [];
    const totalSamples = 180;
    for (let i = 0; i < totalSamples; i += 1) {
      trackPoints.push(curvePoint((Math.PI * 2 * i) / totalSamples));
    }

    U.createEl('path', {
      d: U.pointsToPath(trackPoints, true),
      stroke: TOKENS.track,
      'stroke-width': 1.3,
      'stroke-linejoin': 'round',
    }, svg);

    // 2. 创建由细入粗、由浅入深的彗尾分段与前端实心球
    const cometParts = [];
    for (let i = 0; i < tailSegments; i += 1) {
      const progress = (i + 1) / tailSegments;
      const segEl = U.createEl('path', {
        stroke: U.lerpColor(TOKENS.track, TOKENS.ink, Math.pow(progress, 1.3)),
        'stroke-width': U.lerp(1.35, 2.5, progress).toFixed(2),
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }, svg);
      cometParts.push(segEl);
    }

    const headDot = U.createEl('circle', {
      cx,
      cy,
      r: 2.75,
      fill: TOKENS.ink,
    }, svg);

    /**
     * 根据累计时间渲染彗尾路径与领跑圆点。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 3. 按原片逆参数方向推进，使对角穿心与左右三叶回环完全吻合
      const headTheta = 3.6 - (Math.PI * 2 * elapsed) / cycle;

      for (let i = 0; i < tailSegments; i += 1) {
        const t0 = headTheta + tailAngularSpan * (1 - i / tailSegments);
        const t1 = headTheta + tailAngularSpan * (1 - (i + 1.05) / tailSegments);
        const p0 = curvePoint(t0);
        const pm = curvePoint((t0 + t1) * 0.5);
        const p1 = curvePoint(t1);
        cometParts[i].setAttribute('d', U.pointsToPath([p0, pm, p1], false));
      }

      const headPos = curvePoint(headTheta);
      U.setAttrs(headDot, {
        cx: headPos.x.toFixed(2),
        cy: headPos.y.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'lissajous',
    index: '04',
    label: 'LISSAJOUS',
    titleZh: '利萨如轨迹追踪',
    summary: '基于 3:2 简谐正交频率比生成的闭合利萨如图形，碳黑圆头拖曳渐变彗尾在左右三叶回环间丝滑穿梭。',
    cycleSeconds: 2.1,
    create,
  });
}(window));
