/**
 * 05 Dot-Matrix Thinking — 流派 04：几何与十字（19–24 · R4C1–R4C6）。
 * 包含十字脉冲、对角 X、外框追逐、嵌套方框、沙漏流转与人字箭阵 6 款几何图形策略。
 */
(function registerGeometryPatterns(globalScope) {
  'use strict';

  const R = globalScope.DotMatrixRegistry;

  R.register({
    id: 'dm-quantum-cross',
    index: '19',
    row: 4,
    col: 1,
    label: 'QUANTUM CROSS',
    titleZh: '量子脉冲十字',
    category: 'geometry',
    paletteKey: 'emerald',
    summary: '中心十字轴线发射高频双向脉冲光束，核心节点与四向臂端交替点亮。',
    cycleSeconds: 1.5,
    /**
     * 计算量子脉冲十字在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const axisDist = Math.min(Math.abs(r - mid), Math.abs(c - mid));
      const armMask = Math.exp(-Math.pow(axisDist / 0.65, 2));
      const radial = Math.hypot(c - mid, r - mid);
      const pulse = 0.5 + 0.5 * Math.sin(radial * 1.6 - t * 4.4);
      return armMask * (0.28 + 0.72 * pulse);
    },
  });

  R.register({
    id: 'dm-x-beacon',
    index: '20',
    row: 4,
    col: 2,
    label: 'DIAGONAL X',
    titleZh: '对角交叉光束',
    category: 'geometry',
    paletteKey: 'crimson',
    summary: '主副两条对角线交替向中心汇流并反弹，构成强烈的几何 X 型聚焦视觉。',
    cycleSeconds: 1.6,
    /**
     * 计算对角交叉光束在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dMain = Math.abs(r - c);
      const dAnti = Math.abs(r + c - (N - 1));
      const mask = Math.exp(-Math.pow(Math.min(dMain, dAnti) / 0.72, 2));
      const dist = Math.hypot(c - mid, r - mid);
      const wave = 0.5 + 0.5 * Math.cos(dist * 1.5 + t * 4.0);
      return mask * (0.22 + 0.78 * wave);
    },
  });

  R.register({
    id: 'dm-perimeter-chase',
    index: '21',
    row: 4,
    col: 3,
    label: 'PERIMETER CHASE',
    titleZh: '外框追逐流光',
    category: 'geometry',
    paletteKey: 'amber',
    summary: '能量彗尾沿着点阵最外圈方框高速顺时针巡航，内圈保留微弱共振余辉。',
    cycleSeconds: 1.9,
    /**
     * 计算外框追逐流光在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const ring = Math.max(Math.abs(r - mid), Math.abs(c - mid));
      const ang = Math.atan2(r - mid, c - mid);
      const head = t * 3.5;
      const diff = ((head - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const chase = Math.exp(-diff * 1.3);
      if (ring >= mid - 0.1) return chase;
      if (ring < 0.5) return 0.35 + 0.35 * Math.sin(t * 3.5);
      return chase * 0.18;
    },
  });

  R.register({
    id: 'dm-nested-frames',
    index: '22',
    row: 4,
    col: 4,
    label: 'NESTED FRAMES',
    titleZh: '嵌套方框切换',
    category: 'geometry',
    paletteKey: 'cyan',
    summary: '由内而外逐层点亮离散正方形边框，类似层级缓存或阶段步骤推进。',
    cycleSeconds: 1.6,
    /**
     * 计算嵌套方框切换在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const layer = Math.max(Math.abs(r - mid), Math.abs(c - mid));
      const maxLayer = mid + 0.5;
      const activeLayer = (t * 2.4) % (maxLayer + 1);
      return Math.exp(-Math.pow((layer - activeLayer) / 0.65, 2));
    },
  });

  R.register({
    id: 'dm-hourglass-sand',
    index: '23',
    row: 4,
    col: 5,
    label: 'HOURGLASS FLOW',
    titleZh: '沙漏流转',
    category: 'geometry',
    paletteKey: 'violet',
    summary: '上下对称三角形沙漏包络内，光点沿纵轴周期倾泻并重新注满。',
    cycleSeconds: 2.2,
    /**
     * 计算沙漏流转在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = Math.abs(c - mid);
      const dy = Math.abs(r - mid);
      if (dx > dy + 0.55) return 0;
      const flow = 0.5 + 0.5 * Math.sin(r * 1.15 - t * 4.2);
      const neckBoost = Math.exp(-dy * 0.45) * 0.35;
      return Math.min(1, 0.25 + flow * 0.65 + neckBoost);
    },
  });

  R.register({
    id: 'dm-chevron-march',
    index: '24',
    row: 4,
    col: 6,
    label: 'CHEVRON MARCH',
    titleZh: '人字箭阵推进',
    category: 'geometry',
    paletteKey: 'magenta',
    summary: '多层 V 型人字箭阵向右持续列队行进，表达清晰的方向感与推理推进感。',
    cycleSeconds: 1.45,
    /**
     * 计算人字箭阵推进在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const vCoord = c - Math.abs(r - mid);
      return Math.pow(0.5 + 0.5 * Math.sin(vCoord * 1.35 - t * 4.5), 1.5);
    },
  });
}(window));
