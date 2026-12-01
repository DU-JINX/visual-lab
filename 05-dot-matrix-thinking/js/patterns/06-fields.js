/**
 * 05 Dot-Matrix Thinking — 流派 06：场域与神经（31–36 · R6C1–R6C6）。
 * 包含神经突触脉冲、多频等离子场、棋盘反相、蛇形游走、DNA 双链与跃迁隧道 6 款高级算法。
 */
(function registerFieldsPatterns(globalScope) {
  'use strict';

  const R = globalScope.DotMatrixRegistry;

  R.register({
    id: 'dm-neural-spark',
    index: '31',
    row: 6,
    col: 1,
    label: 'NEURAL SPARK',
    titleZh: '神经突触闪烁',
    category: 'fields',
    paletteKey: 'magenta',
    summary: '每个格点拥有独立质数频率与确定性相位，模拟神经网络权重激活闪烁。',
    cycleSeconds: 2.8,
    /**
     * 计算神经突触闪烁在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const seed = r * 13.37 + c * 29.13 + (r * c) * 7.11;
      const freq = 2.1 + ((r * 5 + c * 3) % 7) * 0.42;
      const spark = 0.5 + 0.5 * Math.sin(t * freq + seed);
      return Math.pow(spark, 2.4);
    },
  });

  R.register({
    id: 'dm-plasma-field',
    index: '32',
    row: 6,
    col: 2,
    label: 'PLASMA FIELD',
    titleZh: '多频等离子场',
    category: 'fields',
    paletteKey: 'amber',
    summary: '四项正交与径向三角场耦合形成有机流动的液态等离子能量云。',
    cycleSeconds: 2.4,
    /**
     * 计算多频等离子场在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const x = (c / Math.max(1, N - 1)) * 3.2;
      const y = (r / Math.max(1, N - 1)) * 3.2;
      const v =
        Math.sin(x + t * 2.2) +
        Math.sin(y - t * 1.9) +
        Math.sin(x + y + t * 1.5) +
        Math.sin(Math.hypot(x - 1.6, y - 1.6) * 2.2 - t * 2.8);
      return 0.5 + v * 0.125;
    },
  });

  R.register({
    id: 'dm-checker-phase',
    index: '33',
    row: 6,
    col: 3,
    label: 'CHECKER PHASE',
    titleZh: '棋盘反相呼吸',
    category: 'fields',
    paletteKey: 'violet',
    summary: '奇偶棋盘格以 π 反相交替明暗呼吸，兼具像素几何秩序与灵动节拍。',
    cycleSeconds: 1.8,
    /**
     * 计算棋盘反相呼吸在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const parity = (r + c) % 2 === 0 ? 0 : Math.PI;
      const wave = 0.5 + 0.5 * Math.sin(t * 3.5 + parity);
      const mid = (N - 1) / 2;
      const focus = 1 - Math.hypot(c - mid, r - mid) / (N * 1.15);
      return wave * (0.45 + 0.55 * focus);
    },
  });

  R.register({
    id: 'dm-snake-serpent',
    index: '34',
    row: 6,
    col: 4,
    label: 'SERPENT PATH',
    titleZh: '蛇形逐格游走',
    category: 'fields',
    paletteKey: 'emerald',
    summary: '光链按弓字形（Boustrophedon）顺序逐格遍历整个点阵，表达逐 Token 扫描处理。',
    cycleSeconds: 3.0,
    /**
     * 计算蛇形逐格游走在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const total = N * N;
      const colInRow = r % 2 === 0 ? c : N - 1 - c;
      const idx = r * N + colInRow;
      const head = (t * (total * 0.42)) % total;
      const diff = (head - idx + total) % total;
      const tailLen = Math.max(5, N * 1.4);
      if (diff > tailLen) return 0;
      return Math.pow(1 - diff / tailLen, 1.45);
    },
  });

  R.register({
    id: 'dm-dna-braid',
    index: '35',
    row: 6,
    col: 5,
    label: 'DNA BRAID',
    titleZh: '双链碱基交织',
    category: 'fields',
    paletteKey: 'cyan',
    summary: '两条反相正弦主链沿纵轴盘旋交织，中心连横微亮如碱基对周期翻转。',
    cycleSeconds: 1.7,
    /**
     * 计算双链碱基交织在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const phase = r * 0.92 - t * 3.8;
      const x1 = mid + Math.sin(phase) * (mid * 0.82);
      const x2 = mid - Math.sin(phase) * (mid * 0.82);
      const s1 = Math.exp(-Math.pow((c - x1) / 0.72, 2));
      const s2 = Math.exp(-Math.pow((c - x2) / 0.72, 2));
      const minX = Math.min(x1, x2);
      const maxX = Math.max(x1, x2);
      const rung = (c > minX && c < maxX && r % 2 === 0) ? 0.28 : 0;
      return Math.min(1, Math.max(s1, s2, rung));
    },
  });

  R.register({
    id: 'dm-warp-tunnel',
    index: '36',
    row: 6,
    col: 6,
    label: 'WARP TUNNEL',
    titleZh: '跃迁隧道',
    category: 'fields',
    paletteKey: 'crimson',
    summary: '透视反比坐标 1/r 驱动同心加速环向观察者迎面飞来，营造超光速思考跃迁感。',
    cycleSeconds: 1.5,
    /**
     * 计算跃迁隧道在 (r, c) 处的点阵能量。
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
      const inv = 4.6 / (dist + 0.75);
      const tunnel = 0.5 + 0.5 * Math.sin(inv + t * 4.8);
      const centerDim = Math.min(1, dist / 1.1 + 0.25);
      return tunnel * centerDim;
    },
  });
}(window));
