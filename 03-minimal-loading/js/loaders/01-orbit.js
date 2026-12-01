/**
 * Loader 01 — ORBIT（椭圆伴星轨道）
 * 倾斜 24° 的浅银椭圆轨道上，实心碳黑行星圆点与对侧加粗圆角弧段同向顺时针公转追逐。
 */
(function registerOrbitLoader(globalScope) {
  'use strict';

  /**
   * 创建 01 ORBIT 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const rx = 31;
    const ry = 16.5;
    const tiltDeg = -24;
    const tiltRad = (tiltDeg * Math.PI) / 180;
    const cosTilt = Math.cos(tiltRad);
    const sinTilt = Math.sin(tiltRad);
    const cycle = 1.8;

    // 1. 初始化 SVG 根画布与倾斜椭圆底轨
    const svg = U.createRootSvg(container, '01 ORBIT Loader');
    U.createEl('ellipse', {
      cx,
      cy,
      rx,
      ry,
      transform: `rotate(${tiltDeg} ${cx} ${cy})`,
      stroke: TOKENS.track,
      'stroke-width': 1.35,
    }, svg);

    const companionArc = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': 2.45,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    const planetDot = U.createEl('circle', {
      cx,
      cy,
      r: 3.7,
      fill: TOKENS.ink,
    }, svg);

    /**
     * 计算倾斜椭圆上指定参数角对应的平面坐标。
     *
     * @param {number} theta - 椭圆参数角（弧度）
     * @returns {{x: number, y: number}} 旋转后的平面坐标
     */
    function pointOnOrbit(theta) {
      const ex = rx * Math.cos(theta);
      const ey = ry * Math.sin(theta);
      return {
        x: cx + ex * cosTilt - ey * sinTilt,
        y: cy + ex * sinTilt + ey * cosTilt,
      };
    }

    /**
     * 根据累计时间渲染当前帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 计算行星公转角及对侧伴行弧段的起止参数角
      const baseAngle = (Math.PI * 2 * elapsed) / cycle - 0.52;
      const dotPos = pointOnOrbit(baseAngle);
      const dotScale = 3.65 + 0.3 * Math.sin(baseAngle);

      const arcStart = baseAngle + Math.PI * 0.72;
      const arcEnd = baseAngle + Math.PI * 1.24;
      const steps = 22;
      const arcPts = [];
      for (let i = 0; i <= steps; i += 1) {
        arcPts.push(pointOnOrbit(U.lerp(arcStart, arcEnd, i / steps)));
      }

      // 3. 更新伴星圆弧与行星位置
      companionArc.setAttribute('d', U.pointsToPath(arcPts, false));
      U.setAttrs(planetDot, {
        cx: dotPos.x.toFixed(2),
        cy: dotPos.y.toFixed(2),
        r: dotScale.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'orbit',
    index: '01',
    label: 'ORBIT',
    titleZh: '椭圆伴星轨道',
    summary: '倾斜 24° 的极细椭圆轨道上，实心碳黑行星与对侧伴行圆弧保持恒定相位差顺时针公转，兼具天体力学秩序与留白张力。',
    cycleSeconds: 1.8,
    create,
  });
}(window));
