/**
 * Loader 13 — CUBE（三维景深线框正方体）
 * 俯仰 23.5° 的三维正方体绕竖轴平稳自转，12 条棱边按实时相机 Z 深度动态排序并插值线宽与明暗。
 */
(function registerCubeLoader(globalScope) {
  'use strict';

  /**
   * 创建 13 CUBE 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const halfSize = 15.6;
    const pitch = 0.41;
    const cosPitch = Math.cos(pitch);
    const sinPitch = Math.sin(pitch);
    const cameraDist = 140;
    const cycle = 3.2;

    // 正方体 8 个标准顶点与 12 条拓扑棱边连接表
    const baseVertices = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edgeIndices = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    // 1. 初始化 SVG 线框分组与 12 条棱边节点
    const svg = U.createRootSvg(container, '13 CUBE Loader');
    const cubeGroup = U.createEl('g', {}, svg);
    const edgeNodes = edgeIndices.map(() => U.createEl('line', {
      'stroke-linecap': 'round',
    }, cubeGroup));

    /**
     * 根据累计时间执行三维旋转透视投影并重排 12 条棱边前后关系。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 绕 Y 轴匀速自转后施加固定 X 轴俯视倾角与温和透视缩放
      const yaw = (Math.PI * 2 * elapsed) / cycle + 0.38;
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);

      const projected = baseVertices.map(([vx, vy, vz]) => {
        const x0 = vx * halfSize;
        const y0 = vy * halfSize;
        const z0 = vz * halfSize;

        const x1 = x0 * cosYaw + z0 * sinYaw;
        const z1 = -x0 * sinYaw + z0 * cosYaw;

        const y2 = y0 * cosPitch - z1 * sinPitch;
        const z2 = y0 * sinPitch + z1 * cosPitch;

        const scale = cameraDist / (cameraDist - z2);
        return {
          x: cx + x1 * scale,
          y: cy + y2 * scale,
          z: z2,
        };
      });

      // 3. 计算每条棱的中点景深，由远及近排序并映射粗细与灰阶
      const renderList = edgeIndices.map(([iA, iB], idx) => {
        const pA = projected[iA];
        const pB = projected[iB];
        const midZ = (pA.z + pB.z) * 0.5;
        return { el: edgeNodes[idx], pA, pB, midZ };
      });

      renderList.sort((a, b) => a.midZ - b.midZ);

      const maxDepth = halfSize * 1.65;
      for (let i = 0; i < renderList.length; i += 1) {
        const item = renderList[i];
        const depthNorm = U.clamp((item.midZ + maxDepth) / (maxDepth * 2), 0, 1);
        U.setAttrs(item.el, {
          x1: item.pA.x.toFixed(2),
          y1: item.pA.y.toFixed(2),
          x2: item.pB.x.toFixed(2),
          y2: item.pB.y.toFixed(2),
          stroke: U.lerpColor('#A4A49E', TOKENS.ink, Math.pow(depthNorm, 0.85)),
          'stroke-width': U.lerp(1.0, 1.95, depthNorm).toFixed(2),
        });
        cubeGroup.appendChild(item.el);
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'cube',
    index: '13',
    label: 'CUBE',
    titleZh: '三维线框立方体',
    summary: '工业 CAD 级三维透视线框正方体，12 条棱边依据实时 Z 轴景深重排遮挡，近端碳黑锐利、远端浅灰纤细。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
