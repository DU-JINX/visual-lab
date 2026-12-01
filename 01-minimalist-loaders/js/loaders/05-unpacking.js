/**
 * Loader 05 — UNPACKING（折纸展合）
 * 四段铰链折线从水平直线逐节弯折闭合为倾斜正方形，轻旋停顿后再平滑舒展回一条直线。
 */
(function registerUnpackingLoader(globalScope) {
  'use strict';

  /**
   * 创建 05 UNPACKING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const cycle = 3.8;

    // 1. 初始化折线与端点朱橘圆点
    const svg = U.createRootSvg(container, '05 UNPACKING Loader');
    const polyPath = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);
    const dot = U.createAccentDot(svg);

    /**
     * 根据累计时间渲染四段铰链的折叠与展开姿态。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const u = U.mod(elapsed / cycle, 1);

      // 2. 分阶段规划折叠进度（直线保持 → 错峰折盒 → 方形微旋 → 错峰展开 → 直线复原）
      let foldProgress = 0;
      let baseRot = 0;
      let staggerDir = 1;

      if (u < 0.12) {
        foldProgress = 0;
        baseRot = 0;
      } else if (u < 0.44) {
        foldProgress = (u - 0.12) / 0.32;
        baseRot = U.easeInOutCubic(foldProgress) * 0.22;
        staggerDir = 1;
      } else if (u < 0.64) {
        foldProgress = 1;
        const holdU = (u - 0.44) / 0.20;
        // 闭合方框状态做小幅钟摆轻转，贴合原视频微倾斜方框帧
        baseRot = U.lerp(0.22, -0.18, U.easeInOutSine(holdU));
      } else if (u < 0.92) {
        foldProgress = 1 - (u - 0.64) / 0.28;
        baseRot = U.easeInOutCubic(foldProgress) * -0.18;
        staggerDir = -1;
      } else {
        foldProgress = 0;
        baseRot = 0;
      }

      // 3. 三个铰链角错峰弯曲至 90°，形成自然的多边形折合过程；边长随折合微调保证视觉体量均衡
      const segLen = U.lerp(13.5, 22.5, U.easeInOutCubic(foldProgress));
      const offsets = staggerDir > 0 ? [0.0, 0.12, 0.24] : [0.24, 0.12, 0.0];
      const jointAngles = offsets.map((off) => {
        const local = U.clamp((foldProgress - off) / (1 - 0.24), 0, 1);
        return U.easeInOutCubic(local) * (Math.PI / 2);
      });

      // 4. 正向运动学递推 5 个关节点坐标（P0 挂载朱橘圆点）
      const pts = [{ x: 0, y: 0 }];
      let heading = baseRot;
      for (let i = 0; i < 4; i += 1) {
        if (i > 0) {
          heading += jointAngles[i - 1];
        }
        const prev = pts[pts.length - 1];
        pts.push({
          x: prev.x + segLen * Math.cos(heading),
          y: prev.y + segLen * Math.sin(heading),
        });
      }

      // 5. 计算包围盒中心并将整体平移锚定到画布正中，杜绝折叠过程画面漂移
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const p of pts) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      const shiftX = cx - (minX + maxX) / 2;
      const shiftY = cy - (minY + maxY) / 2;
      const centered = pts.map((p) => ({ x: p.x + shiftX, y: p.y + shiftY }));

      polyPath.setAttribute('d', U.pointsToPath(centered, false));
      U.setAttrs(dot, {
        cx: centered[0].x.toFixed(2),
        cy: centered[0].y.toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'unpacking',
    index: '05',
    label: 'UNPACKING',
    titleZh: '折纸解包',
    summary: '四段铰链连杆通过错峰运动学在水平直线与闭合微倾方框之间往复折合，朱橘圆点始终锚定首端。',
    cycleSeconds: 3.8,
    create,
  });
}(window));
