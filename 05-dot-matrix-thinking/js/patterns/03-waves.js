/**
 * 05 Dot-Matrix Thinking — 流派 03：错峰与行波（13–18 · R3C1–R3C6）。
 * 对应 Anime.js 网格 stagger 哲学，覆盖斜向波、正弦幕布、瀑布流与对称频谱。
 */
(function registerWavesPatterns(globalScope) {
  'use strict';

  const R = globalScope.DotMatrixRegistry;

  R.register({
    id: 'dm-diagonal-stagger',
    index: '13',
    row: 3,
    col: 1,
    label: 'DIAGONAL STAGGER',
    titleZh: '斜向错峰波',
    category: 'waves',
    paletteKey: 'cyan',
    summary: '经典 r+c 对角错峰扫描脉冲，从左上角匀速掠过整个点阵至右下角。',
    cycleSeconds: 1.4,
    /**
     * 计算斜向错峰波在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      return 0.5 + 0.5 * Math.sin((r + c) * 0.82 - t * 4.5);
    },
  });

  R.register({
    id: 'dm-sine-curtain',
    index: '14',
    row: 3,
    col: 2,
    label: 'SINE CURTAIN',
    titleZh: '正弦光幕',
    category: 'waves',
    paletteKey: 'amber',
    summary: '横向行进正弦曲线在点阵纵向展开平滑光带，如示波器波形流过屏幕。',
    cycleSeconds: 1.6,
    /**
     * 计算正弦光幕在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const waveY = mid + Math.sin(c * 0.95 - t * 4.2) * (mid * 0.78);
      return Math.exp(-Math.pow((r - waveY) / 0.95, 2));
    },
  });

  R.register({
    id: 'dm-column-cascade',
    index: '15',
    row: 3,
    col: 3,
    label: 'COLUMN CASCADE',
    titleZh: '矩阵雨瀑',
    category: 'waves',
    paletteKey: 'emerald',
    summary: '各列以不同初始相位与下落速度滴落流光尾迹，致敬经典黑客帝国数字雨。',
    cycleSeconds: 2.0,
    /**
     * 计算矩阵雨瀑在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const speed = 2.6 + ((c * 37) % 5) * 0.45;
      const offset = ((c * 1.73) % 1) * N;
      const head = (t * speed + offset) % (N + 2.5);
      const dist = head - r;
      if (dist < -0.35) return 0;
      if (dist < 0.45) return 1;
      return Math.exp(-dist * 0.62);
    },
  });

  R.register({
    id: 'dm-row-scanner',
    index: '16',
    row: 3,
    col: 4,
    label: 'ROW SCANNER',
    titleZh: '往复行扫描',
    category: 'waves',
    paletteKey: 'crimson',
    summary: '水平光栅带自上而下再自下而上往复扫描，搭配轻微横向呼吸亮度梯度。',
    cycleSeconds: 2.1,
    /**
     * 计算往复行扫描在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const scanRow = mid + Math.sin(t * 2.95) * mid;
      const bar = Math.exp(-Math.pow((r - scanRow) / 0.85, 2));
      const edge = 0.72 + 0.28 * Math.cos(((c - mid) / Math.max(1, mid)) * 1.3);
      return bar * edge;
    },
  });

  R.register({
    id: 'dm-equalizer-bars',
    index: '17',
    row: 3,
    col: 5,
    label: 'EQUALIZER BARS',
    titleZh: '对称声谱柱',
    category: 'waves',
    paletteKey: 'magenta',
    summary: '以中轴线为基准向两侧对称跃动的音频均衡器光柱，适合语音思考态。',
    cycleSeconds: 1.8,
    /**
     * 计算对称声谱柱在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const mid = (N - 1) / 2;
      const amp = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 4.4 + c * 1.15) * Math.cos(t * 2.1 - c * 0.65));
      const halfH = amp * (mid + 0.45);
      const dy = Math.abs(r - mid);
      if (dy <= halfH) {
        return 0.45 + 0.55 * (1 - dy / Math.max(0.5, halfH + 0.4));
      }
      return Math.max(0, 1 - (dy - halfH) * 1.8) * 0.25;
    },
  });

  R.register({
    id: 'dm-cross-waves',
    index: '18',
    row: 3,
    col: 6,
    label: 'CROSS WAVES',
    titleZh: '正交驻波网',
    category: 'waves',
    paletteKey: 'violet',
    summary: '横向与纵向两束正交行波相乘叠加，呈现网格矩阵节拍明暗交织。',
    cycleSeconds: 1.75,
    /**
     * 计算正交驻波网在 (r, c) 处的点阵能量。
     *
     * @param {number} r - 行索引
     * @param {number} c - 列索引
     * @param {number} N - 点阵边长
     * @param {number} t - 时间（秒）
     * @returns {number} 能量值 [0, 1]
     */
    compute(r, c, N, t) {
      const wx = 0.5 + 0.5 * Math.sin(c * 1.2 - t * 3.6);
      const wy = 0.5 + 0.5 * Math.sin(r * 1.2 + t * 3.1);
      return wx * 0.5 + wy * 0.5;
    },
  });
}(window));
