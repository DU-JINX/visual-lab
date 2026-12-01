/**
 * 05 Dot-Matrix Thinking — 流派 01：波纹与脉冲（01–06 · R1C1–R1C6）。
 * 包含 6 款基于欧氏、曼哈顿、切比雪夫距离与双波源干涉的纯数学点阵思考策略。
 */
(function registerRipplesPatterns(globalScope) {
  'use strict';

  const R = globalScope.DotMatrixRegistry;

  R.register({
    id: 'dm-radial-ripple',
    index: '01',
    row: 1,
    col: 1,
    label: 'RADIAL RIPPLE',
    titleZh: '中心涟漪',
    category: 'ripples',
    paletteKey: 'crimson',
    summary: '以点阵中心为波源按欧氏距离向外传播连续正弦波，经典 AI 脉冲扩散思考态。',
    cycleSeconds: 1.5,
    /**
     * 计算中心涟漪在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dist = Math.hypot(c - mid, r - mid);
      return 0.5 + 0.5 * Math.sin(dist * 1.55 - t * 4.2);
    },
  });

  R.register({
    id: 'dm-diamond-echo',
    index: '02',
    row: 1,
    col: 2,
    label: 'DIAMOND ECHO',
    titleZh: '菱形回声',
    category: 'ripples',
    paletteKey: 'cyan',
    summary: '使用曼哈顿距离 |dx|+|dy| 驱动向外收缩与回弹的尖锐菱形光波。',
    cycleSeconds: 1.6,
    /**
     * 计算菱形回声在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const manhattan = Math.abs(c - mid) + Math.abs(r - mid);
      return Math.pow(0.5 + 0.5 * Math.sin(manhattan * 1.25 - t * 3.9), 1.4);
    },
  });

  R.register({
    id: 'dm-square-pulse',
    index: '03',
    row: 1,
    col: 3,
    label: 'SQUARE PULSE',
    titleZh: '方框脉动',
    category: 'ripples',
    paletteKey: 'emerald',
    summary: '以切比雪夫距离 max(|dx|,|dy|) 驱动同心正方形边框逐层呼吸亮灭。',
    cycleSeconds: 1.7,
    /**
     * 计算方框脉动在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const cheb = Math.max(Math.abs(c - mid), Math.abs(r - mid));
      return 0.5 + 0.5 * Math.cos(cheb * 1.85 - t * 3.7);
    },
  });

  R.register({
    id: 'dm-dual-interference',
    index: '04',
    row: 1,
    col: 4,
    label: 'DUAL INTERFERENCE',
    titleZh: '双源干涉',
    category: 'ripples',
    paletteKey: 'violet',
    summary: '左上与右下对角两个相干波源同步向外发射脉冲，在点阵中央交叠出干涉条纹。',
    cycleSeconds: 1.8,
    /**
     * 计算双源干涉在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const d1 = Math.hypot(c - 0.8, r - 0.8);
      const d2 = Math.hypot(c - (N - 1.8), r - (N - 1.8));
      const w = Math.sin(d1 * 1.45 - t * 3.6) + Math.sin(d2 * 1.45 - t * 3.6);
      return 0.5 + 0.25 * w;
    },
  });

  R.register({
    id: 'dm-breathing-core',
    index: '05',
    row: 1,
    col: 5,
    label: 'BREATHING CORE',
    titleZh: '核芯呼吸',
    category: 'ripples',
    paletteKey: 'amber',
    summary: '高亮能量核随正弦呼吸节律膨胀与回缩，柔和而专注地传达推理蓄力感。',
    cycleSeconds: 2.2,
    /**
     * 计算核芯呼吸在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dist = Math.hypot(c - mid, r - mid);
      const radius = mid * (0.35 + 0.62 * (0.5 + 0.5 * Math.sin(t * 2.85)));
      return Math.exp(-Math.pow(dist / Math.max(0.75, radius), 2.1));
    },
  });

  R.register({
    id: 'dm-shockwave-ring',
    index: '06',
    row: 1,
    col: 6,
    label: 'SHOCKWAVE RING',
    titleZh: '冲击光环',
    category: 'ripples',
    paletteKey: 'magenta',
    summary: '单道高斯细光环由中心爆发扩张至边界并自然衰减消散，周而复始。',
    cycleSeconds: 1.65,
    /**
     * 计算冲击光环在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const maxR = mid * 1.45;
      const dist = Math.hypot(c - mid, r - mid);
      const prog = (t * 0.62) % 1;
      const ringR = prog * maxR;
      const ring = Math.exp(-Math.pow((dist - ringR) / 0.72, 2));
      return ring * (1 - prog * 0.35);
    },
  });
}(window));
