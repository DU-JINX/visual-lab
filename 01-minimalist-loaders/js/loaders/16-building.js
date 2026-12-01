/**
 * Loader 16 — BUILDING（3D 线框立方体构建）
 * 透视投影 3D 线框立方体平滑翻滚，按 Z 景深实时排序与明暗着色（前实黑、后柔灰），朱橘圆点沿 12 条棱边循环游走。
 */
(function registerBuildingLoader(globalScope) {
  'use strict';

  /**
   * 创建 16 BUILDING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = TOKENS.centerY;
    const half = 15.2;
    const fov = 175;
    const cycle = 5.2;

    // 1. 定义立方体 8 个局部 3D 顶点、12 条棱边及橘点巡游的闭合 8 顶点环路
    const baseVerts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    const dotLoop = [0, 1, 5, 6, 2, 3, 7, 4];

    // 2. 预创建按绘制层级分层排列的 12 条边线池（含前后双层橘点，实现无 DOM 重排的精确遮挡）
    const svg = U.createRootSvg(container, '16 BUILDING Loader');
    const backLines = [];
    for (let i = 0; i < 6; i += 1) {
      backLines.push(U.createEl('line', {
        'stroke-linecap': 'round',
      }, svg));
    }
    const dotBack = U.createAccentDot(svg);
    const frontLines = [];
    for (let i = 0; i < 6; i += 1) {
      frontLines.push(U.createEl('line', {
        'stroke-linecap': 'round',
      }, svg));
    }
    const dotFront = U.createAccentDot(svg);
    const allLinePool = backLines.concat(frontLines);

    /**
     * 对 3D 点执行 X/Y/Z 欧拉旋转与透视投影。
     *
     * @param {number} x - 局部 X
     * @param {number} y - 局部 Y
     * @param {number} z - 局部 Z
     * @param {number} rx - 绕 X 倾角
     * @param {number} ry - 绕 Y 旋转角
     * @param {number} rz - 绕 Z 倾角
     * @returns {{x: number, y: number, z: number}} 投影坐标与景深 z
     */
    function project3D(x, y, z, rx, ry, rz) {
      // 绕 Y 轴旋转
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      // 绕 X 轴俯仰
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      // 绕 Z 轴轻旋
      const cosZ = Math.cos(rz);
      const sinZ = Math.sin(rz);
      const x3 = x1 * cosZ - y2 * sinZ;
      const y3 = x1 * sinZ + y2 * cosZ;

      const scale = fov / (fov - z2);
      return {
        x: cx + x3 * scale,
        y: cy + y3 * scale,
        z: z2,
      };
    }

    /**
     * 根据累计时间更新 3D 立方体投影、景深着色与棱边巡游橘点。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const ry = (elapsed / cycle) * Math.PI * 2;
      const rx = 0.56 + 0.14 * Math.sin((elapsed / cycle) * Math.PI * 2);
      const rz = 0.08 * Math.cos((elapsed / cycle) * Math.PI * 2);

      // 3. 投影全部 8 个顶点并按每条棱的中点 Z 深度从后往前排序
      const projected = baseVerts.map(([vx, vy, vz]) => project3D(vx * half, vy * half, vz * half, rx, ry, rz));
      const sortedEdges = edges.map(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        return { pa, pb, zAvg: (pa.z + pb.z) * 0.5 };
      }).sort((m, n) => m.zAvg - n.zAvg);

      for (let i = 0; i < 12; i += 1) {
        const { pa, pb, zAvg } = sortedEdges[i];
        const depthNorm = U.clamp((zAvg + half * 1.45) / (half * 2.9), 0, 1);
        const color = U.lerpColor('#CECEC7', TOKENS.ink, U.easeOutQuad(depthNorm));
        const width = U.lerp(1.75, 2.45, depthNorm);
        U.setAttrs(allLinePool[i], {
          x1: pa.x.toFixed(2),
          y1: pa.y.toFixed(2),
          x2: pb.x.toFixed(2),
          y2: pb.y.toFixed(2),
          stroke: color,
          'stroke-width': width.toFixed(2),
        });
      }

      // 4. 计算沿立方体棱边逐顶点游走的橘点 3D 坐标，按深度切换前景/背景图层
      const edgeStep = (elapsed / cycle) * dotLoop.length;
      const idx0 = U.mod(Math.floor(edgeStep), dotLoop.length);
      const idx1 = (idx0 + 1) % dotLoop.length;
      const frac = U.easeInOutCubic(edgeStep - Math.floor(edgeStep));
      const v0 = baseVerts[dotLoop[idx0]];
      const v1 = baseVerts[dotLoop[idx1]];
      const dp = project3D(
        U.lerp(v0[0], v1[0], frac) * half,
        U.lerp(v0[1], v1[1], frac) * half,
        U.lerp(v0[2], v1[2], frac) * half,
        rx,
        ry,
        rz
      );

      const dotDepth = U.clamp((dp.z + half * 1.5) / (half * 3.0), 0, 1);
      const isFront = dp.z >= 0;
      const dotR = U.lerp(3.3, 4.15, dotDepth);
      const dotOp = U.lerp(0.72, 1.0, dotDepth);

      U.setAttrs(dotFront, {
        cx: dp.x.toFixed(2),
        cy: dp.y.toFixed(2),
        r: dotR.toFixed(2),
        'fill-opacity': isFront ? dotOp.toFixed(3) : '0',
      });
      U.setAttrs(dotBack, {
        cx: dp.x.toFixed(2),
        cy: dp.y.toFixed(2),
        r: dotR.toFixed(2),
        'fill-opacity': isFront ? '0' : dotOp.toFixed(3),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'building',
    index: '16',
    label: 'BUILDING',
    titleZh: '立体构建',
    summary: '真 3D 透视线框立方体匀速旋转，12 条棱按景深动态切换碳黑与浅灰明暗，朱橘圆点沿立方体棱边巡游。',
    cycleSeconds: 5.2,
    create,
  });
}(window));
