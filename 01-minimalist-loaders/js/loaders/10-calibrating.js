/**
 * Loader 10 — CALIBRATING（弦线拨动校准）
 * 两端立柱拉紧水平细弦；左侧悬停的橘色圆点下坠拨动弦线成非对称 V 型张力折角，随后弹回悬停而弦线阻尼震颤归平。
 */
(function registerCalibratingLoader(globalScope) {
  'use strict';

  /**
   * 创建 10 CALIBRATING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const leftX = 34;
    const rightX = 86;
    const wireY = 59;
    const postHalfH = 5.2;
    const pluckX = 46;
    const hoverX = 39;
    const hoverY = 43.5;
    const cycle = 2.55;
    const wireSamples = 48;

    // 1. 绘制左右固定立柱、可形变拉紧弦线与校准橘点
    const svg = U.createRootSvg(container, '10 CALIBRATING Loader');
    U.createEl('line', {
      x1: leftX,
      y1: wireY - postHalfH,
      x2: leftX,
      y2: wireY + postHalfH,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    U.createEl('line', {
      x1: rightX,
      y1: wireY - postHalfH,
      x2: rightX,
      y2: wireY + postHalfH,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const wirePath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const dot = U.createAccentDot(svg);

    /**
     * 根据累计时间渲染拨弦与阻尼震颤归平过程。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const u = U.mod(elapsed / cycle, 1);
      let dotX = hoverX;
      let dotY = hoverY;
      const pts = [];

      // 2. 分阶段控制：0.00~0.16 悬停 → 0.16~0.38 下坠压弦成 V 型 → 0.38~1.00 弹回且弦线阻尼震动校准
      if (u < 0.16) {
        dotX = hoverX;
        dotY = hoverY;
        pts.push({ x: leftX, y: wireY }, { x: rightX, y: wireY });
      } else if (u < 0.38) {
        const p = (u - 0.16) / 0.22;
        const e = U.easeInOutCubic(p);
        dotX = U.lerp(hoverX, pluckX, e);
        // 前半段落至弦面，后半段向下拉紧至 V 尖（深度 10.5px）
        const dip = p < 0.42 ? 0 : U.easeOutQuad((p - 0.42) / 0.58) * 10.5;
        dotY = p < 0.42
          ? U.lerp(hoverY, wireY - 2, U.easeInQuad(p / 0.42))
          : wireY + dip + 2.8;
        pts.push(
          { x: leftX, y: wireY },
          { x: pluckX, y: wireY + dip },
          { x: rightX, y: wireY }
        );
      } else {
        // 3. 脱弦瞬间橘点弹回悬停位，弦线按一阶/二阶阻尼驻波震荡至完全水平归零
        const releaseU = (u - 0.38) / 0.62;
        const returnT = U.clamp(releaseU / 0.26, 0, 1);
        dotX = U.lerp(pluckX, hoverX, U.easeOutCubic(returnT));
        dotY = U.lerp(wireY + 11, hoverY, U.easeOutBack(returnT, 1.1));

        const decay = Math.exp(-releaseU * 6.5);
        const amp1 = 9.5 * decay * Math.cos(releaseU * Math.PI * 5.5);
        const amp2 = 2.6 * Math.exp(-releaseU * 9.0) * Math.cos(releaseU * Math.PI * 10.5);

        for (let i = 0; i <= wireSamples; i += 1) {
          const s = i / wireSamples;
          const x = U.lerp(leftX, rightX, s);
          const y = wireY + amp1 * Math.sin(Math.PI * s) + amp2 * Math.sin(2 * Math.PI * s);
          pts.push({ x, y });
        }
      }

      wirePath.setAttribute('d', U.pointsToPath(pts, false));
      U.setAttrs(dot, {
        cx: dotX.toFixed(2),
        cy: dotY.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'calibrating',
    index: '10',
    label: 'CALIBRATING',
    titleZh: '弦线校准',
    summary: '橘色圆点坠落拨动两端固定的拉紧细弦形成非对称 V 型张力，随后弹回悬停位，弦线经阻尼余震校准归平。',
    cycleSeconds: 2.55,
    create,
  });
}(window));
