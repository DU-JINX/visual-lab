/**
 * 05 Dot-Matrix Thinking — 流派 05：粒子与轨道（25–30 · R5C1–R5C6）。
 * 在离散点阵画布上映射连续轨道（双星、利萨如、∞字、三星、摆锤、彗星）的实时光斑。
 */
(function registerOrbitsPatterns(globalScope) {
  'use strict';

  const R = globalScope.DotMatrixRegistry;

  R.register({
    id: 'dm-twin-orbit',
    index: '25',
    row: 5,
    col: 1,
    label: 'TWIN ORBIT',
    titleZh: '双星共轨',
    category: 'orbits',
    paletteKey: 'amber',
    summary: '两颗反相高亮光核绕中心圆轨高速旋转，彼此在点阵中拉出柔和引力光晕。',
    cycleSeconds: 2.2,
    /**
     * 计算双星共轨在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const rad = mid * 0.72;
      const ox = Math.cos(t * 2.8) * rad;
      const oy = Math.sin(t * 2.8) * rad;
      const d1 = Math.hypot(c - mid - ox, r - mid - oy);
      const d2 = Math.hypot(c - mid + ox, r - mid + oy);
      return Math.min(1, Math.exp(-d1 * 0.85) + Math.exp(-d2 * 0.85));
    },
  });

  R.register({
    id: 'dm-lissajous-dot',
    index: '26',
    row: 5,
    col: 2,
    label: 'LISSAJOUS TRACE',
    titleZh: '利萨如轨迹',
    category: 'orbits',
    paletteKey: 'violet',
    summary: '3:2 频比谐振光点连同 4 段延迟残影在点阵中勾勒出经典的利萨如结。',
    cycleSeconds: 2.6,
    /**
     * 计算利萨如轨迹在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const amp = mid * 0.82;
      let energy = 0;
      for (let k = 0; k < 5; k += 1) {
        const tk = t - k * 0.085;
        const px = mid + Math.sin(tk * 2.6) * amp;
        const py = mid + Math.sin(tk * 3.9 + Math.PI / 2) * amp;
        const d = Math.hypot(c - px, r - py);
        const w = Math.exp(-d * 1.15) * (1 - k * 0.16);
        if (w > energy) energy = w;
      }
      return energy;
    },
  });

  R.register({
    id: 'dm-figure-eight',
    index: '27',
    row: 5,
    col: 3,
    label: 'INFINITY EIGHT',
    titleZh: '无限循环轨',
    category: 'orbits',
    paletteKey: 'cyan',
    summary: '双核拖尾沿伯努利双纽线（∞ 字）持续巡航，自带无尽迭代的隐喻。',
    cycleSeconds: 2.4,
    /**
     * 计算无限循环轨在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const ampX = mid * 0.88;
      const ampY = mid * 0.62;
      let peak = 0;
      for (let k = 0; k < 4; k += 1) {
        const tk = t * 2.6 - k * 0.22;
        const px = mid + Math.sin(tk) * ampX;
        const py = mid + Math.sin(tk * 2) * ampY;
        const d = Math.hypot(c - px, r - py);
        peak = Math.max(peak, Math.exp(-d * 1.1) * (1 - k * 0.2));
      }
      return peak;
    },
  });

  R.register({
    id: 'dm-tri-satellites',
    index: '28',
    row: 5,
    col: 4,
    label: 'TRI SATELLITES',
    titleZh: '三星巡航',
    category: 'orbits',
    paletteKey: 'crimson',
    summary: '三颗相位差 120° 的呼吸轨道卫星围绕中心协同旋转，并周期缩放轨道半径。',
    cycleSeconds: 2.5,
    /**
     * 计算三星巡航在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const rad = mid * (0.58 + 0.24 * Math.sin(t * 2.1));
      let best = 0;
      for (let i = 0; i < 3; i += 1) {
        const a = t * 2.5 + (i * Math.PI * 2) / 3;
        const d = Math.hypot(c - (mid + Math.cos(a) * rad), r - (mid + Math.sin(a) * rad));
        best = Math.max(best, Math.exp(-d * 0.95));
      }
      return best;
    },
  });

  R.register({
    id: 'dm-pendulum-sweep',
    index: '29',
    row: 5,
    col: 5,
    label: 'PENDULUM ARC',
    titleZh: '弧摆扫频',
    category: 'orbits',
    paletteKey: 'emerald',
    summary: '悬挂于顶部的重力摆球沿下半圆弧往复钟摆摇荡，呈现经典物理节奏感。',
    cycleSeconds: 2.1,
    /**
     * 计算弧摆扫频在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const pivotX = mid;
      const pivotY = 0.2;
      const len = (N - 1) * 0.72;
      let peak = 0;
      for (let k = 0; k < 4; k += 1) {
        const ang = Math.sin((t - k * 0.06) * 3.0) * 1.05;
        const bx = pivotX + Math.sin(ang) * len;
        const by = pivotY + Math.cos(ang) * len;
        const d = Math.hypot(c - bx, r - by);
        peak = Math.max(peak, Math.exp(-d * 0.92) * (1 - k * 0.22));
      }
      return peak;
    },
  });

  R.register({
    id: 'dm-comet-ring',
    index: '30',
    row: 5,
    col: 6,
    label: 'COMET RING',
    titleZh: '圆轨彗尾',
    category: 'orbits',
    paletteKey: 'magenta',
    summary: '高能彗星沿着光滑圆环高速追光，尾部形成连续衰减的半圆弧光迹。',
    cycleSeconds: 1.6,
    /**
     * 计算圆轨彗尾在 (r, c) 处的点阵能量。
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
      const ringMask = Math.exp(-Math.pow((dist - mid * 0.76) / 0.75, 2));
      const ang = Math.atan2(dy, dx);
      const head = t * 4.0;
      const diff = ((head - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      return ringMask * Math.exp(-diff * 0.9);
    },
  });
}(window));
