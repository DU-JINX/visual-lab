/**
 * Loader 09 — RENDERING（多边形形变渲染）
 * 闭合黑色轮廓在圆润三角、正圆与微倾方框之间连续旋转形变，朱橘圆点顺时针紧贴轮廓游走。
 */
(function registerRenderingLoader(globalScope) {
  'use strict';

  /**
   * 创建 09 RENDERING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const cycle = 4.2;
    const samples = 96;

    // 1. 初始化闭合形变路径与轮廓巡游橘点
    const svg = U.createRootSvg(container, '09 RENDERING Loader');
    const shapePath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);
    const dot = U.createAccentDot(svg);

    /**
     * 计算指定极角下三类基础几何原语的轮廓半径（极坐标连续形变，无拓扑跳变）。
     *
     * @param {number} localAngle - 局部极角（弧度）
     * @param {number} kind - 0 为圆角三角，1 为正圆，2 为正方
     * @returns {number} 极径长度
     */
    function primitiveRadius(localAngle, kind) {
      if (kind === 1) {
        return 21.2;
      }
      if (kind === 0) {
        // 圆润莱洛风正三角形（尖角轻度柔化，贴合原视频 09 帧轮廓）
        const sector = (Math.PI * 2) / 3;
        const a = U.mod(localAngle + Math.PI / 6, sector) - sector / 2;
        const exactTri = 13.8 / Math.cos(a * 0.84);
        return U.lerp(21.2, exactTri, 0.85);
      }
      // 利落几何正方形轮廓
      const sector = Math.PI / 2;
      const a = U.mod(localAngle + Math.PI / 4, sector) - sector / 2;
      return 18.8 / Math.cos(a * 0.96);
    }

    /**
     * 根据当前混合阶段与局部极角计算实时形变半径。
     *
     * @param {number} localAngle - 局部极角
     * @param {number} stageA - 起始原语索引
     * @param {number} stageB - 目标原语索引
     * @param {number} mix - 缓动混合因子 [0, 1]
     * @returns {number} 混合后的极径
     */
    function morphedRadius(localAngle, stageA, stageB, mix) {
      return U.lerp(primitiveRadius(localAngle, stageA), primitiveRadius(localAngle, stageB), mix);
    }

    /**
     * 根据累计时间渲染多边形形变与橘点巡游帧。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 将周期切分为 3 段（三角→正圆→正方→三角），每段前短暂展示纯态再平滑形变
      const u = U.mod(elapsed / cycle, 1);
      const scaled = u * 3;
      const stageA = Math.floor(scaled) % 3;
      const stageB = (stageA + 1) % 3;
      const frac = scaled - Math.floor(scaled);
      const morphT = frac < 0.24 ? 0 : U.easeInOutCubic((frac - 0.24) / 0.76);

      // 3. 伴随轻柔顺时针自转，采样 96 点拼装闭合路径
      const shapeRot = (elapsed / cycle) * Math.PI * 2 * 0.35;
      const pts = [];
      for (let i = 0; i < samples; i += 1) {
        const worldAngle = (i / samples) * Math.PI * 2;
        const r = morphedRadius(worldAngle - shapeRot, stageA, stageB, morphT);
        pts.push({
          x: cx + r * Math.cos(worldAngle),
          y: cy + r * Math.sin(worldAngle),
        });
      }
      shapePath.setAttribute('d', U.pointsToPath(pts, true));

      // 4. 朱橘圆点沿同一形变轮廓顺时针公转
      const dotWorldAngle = -Math.PI / 2 + (elapsed / cycle) * Math.PI * 2 * 1.5;
      const dotR = morphedRadius(dotWorldAngle - shapeRot, stageA, stageB, morphT);
      U.setAttrs(dot, {
        cx: (cx + dotR * Math.cos(dotWorldAngle)).toFixed(2),
        cy: (cy + dotR * Math.sin(dotWorldAngle)).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'rendering',
    index: '09',
    label: 'RENDERING',
    titleZh: '几何渲染',
    summary: '采用极坐标连续形变在圆角三角、正圆与方框三种基础图元间无缝流转，朱橘圆点贴合轮廓持续巡游。',
    cycleSeconds: 4.2,
    create,
  });
}(window));
