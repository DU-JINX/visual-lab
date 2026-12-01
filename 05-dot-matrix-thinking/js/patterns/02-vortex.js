/**
 * 05 Dot-Matrix Thinking — 流派 02：螺旋与雷达（07–12 · R2C1–R2C6）。
 * 包含 6 款基于极坐标角度、螺旋相位与雷达余晖衰减的旋转扫描策略。
 */
(function registerVortexPatterns(globalScope) {
  'use strict';

  const R = globalScope.DotMatrixRegistry;

  R.register({
    id: 'dm-spiral-vortex',
    index: '07',
    row: 2,
    col: 1,
    label: 'SPIRAL VORTEX',
    titleZh: '阿基米德螺旋',
    category: 'vortex',
    paletteKey: 'violet',
    summary: '极角与径向距离耦合生成连续内旋单臂光带，模拟信息汇聚向核心收敛。',
    cycleSeconds: 1.45,
    /**
     * 计算阿基米德螺旋在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = c - mid;
      const dy = r - mid;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      return 0.5 + 0.5 * Math.sin(ang + dist * 1.25 - t * 4.3);
    },
  });

  R.register({
    id: 'dm-double-helix-spin',
    index: '08',
    row: 2,
    col: 2,
    label: 'DOUBLE SPIRAL',
    titleZh: '双臂星系旋涡',
    category: 'vortex',
    paletteKey: 'magenta',
    summary: '双倍极角构造对称双旋臂星系结构，旋转平滑且中心保持柔和微光。',
    cycleSeconds: 1.5,
    /**
     * 计算双臂星系旋涡在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = c - mid;
      const dy = r - mid;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const arm = 0.5 + 0.5 * Math.sin(ang * 2 + dist * 1.05 - t * 4.1);
      return dist < 0.3 ? 0.65 : arm;
    },
  });

  R.register({
    id: 'dm-radar-sweep',
    index: '09',
    row: 2,
    col: 3,
    label: 'RADAR SWEEP',
    titleZh: '雷达余晖扫描',
    category: 'vortex',
    paletteKey: 'emerald',
    summary: '经典声呐/雷达顺时针旋转扫描波束，尾迹按角度差呈指数级余晖衰减。',
    cycleSeconds: 1.85,
    /**
     * 计算雷达余晖扫描在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = c - mid;
      const dy = r - mid;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.25) return 0.9;
      const ang = Math.atan2(dy, dx);
      const beam = t * 3.4;
      const diff = ((beam - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const trail = Math.exp(-diff * 1.45);
      const mask = dist <= mid * 1.15 ? 1 : 0.45;
      return trail * mask;
    },
  });

  R.register({
    id: 'dm-pinwheel-blades',
    index: '10',
    row: 2,
    col: 4,
    label: 'PINWHEEL BLADES',
    titleZh: '四叶风车',
    category: 'vortex',
    paletteKey: 'amber',
    summary: '4 次极角谐波构成四瓣风车叶片，围绕中心轴高速匀角速度旋转。',
    cycleSeconds: 1.4,
    /**
     * 计算四叶风车在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = c - mid;
      const dy = r - mid;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.25) return 0.55;
      const ang = Math.atan2(dy, dx);
      return Math.pow(0.5 + 0.5 * Math.cos(ang * 4 - t * 4.5), 1.6);
    },
  });

  R.register({
    id: 'dm-concentric-orbit',
    index: '11',
    row: 2,
    col: 5,
    label: 'COUNTER RINGS',
    titleZh: '同心反旋环',
    category: 'vortex',
    paletteKey: 'cyan',
    summary: '内圈与外圈按相反角速度反向旋转，模拟齿轮与多级缓存同步运转。',
    cycleSeconds: 2.0,
    /**
     * 计算同心反旋环在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = c - mid;
      const dy = r - mid;
      const ring = Math.round(Math.max(Math.abs(dx), Math.abs(dy)));
      if (ring === 0) return 0.5 + 0.5 * Math.sin(t * 3.5);
      const dir = ring % 2 === 0 ? 1 : -1;
      const ang = Math.atan2(dy, dx);
      return 0.5 + 0.5 * Math.cos(ang * 2 - t * 3.4 * dir);
    },
  });

  R.register({
    id: 'dm-lighthouse-beam',
    index: '12',
    row: 2,
    col: 6,
    label: 'DUAL BEACON',
    titleZh: '双束灯塔',
    category: 'vortex',
    paletteKey: 'crimson',
    summary: '180° 对称双向光柱扫过整个点阵，高对比聚焦光束充满秩序感。',
    cycleSeconds: 1.9,
    /**
     * 计算双束灯塔在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const dx = c - mid;
      const dy = r - mid;
      const beamAng = t * 2.4;
      const perp = Math.abs(dx * Math.sin(beamAng) - dy * Math.cos(beamAng));
      return Math.exp(-Math.pow(perp / 0.85, 2));
    },
  });
}(window));
