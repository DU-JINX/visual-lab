/**
 * Loader 10 — SORT（条形排序演算）
 * 8 条左对齐不等长圆角横条，从乱序排列沿纵向平滑交换归位为阶梯升序，短暂停留后再次洗牌循环。
 */
(function registerSortLoader(globalScope) {
  'use strict';

  /**
   * 创建 10 SORT 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const barCount = 8;
    const leftX = 36;
    const rowGap = 5.5;
    const topRowY = TOKENS.centerY - ((barCount - 1) * rowGap) / 2;
    const cycle = 3.2;

    // 乱序行号映射：每个元素代表第 i 短横条在乱序态所处的行索引（0..7 互不重复）
    const scrambledRows = [0, 5, 2, 6, 1, 7, 3, 4];

    // 1. 初始化 8 条长度递增的左对齐圆角横条
    const svg = U.createRootSvg(container, '10 SORT Loader');
    const bars = [];

    for (let rank = 0; rank < barCount; rank += 1) {
      const length = 10.5 + rank * 5.2;
      const lineEl = U.createEl('line', {
        x1: leftX,
        y1: topRowY + rank * rowGap,
        x2: (leftX + length).toFixed(2),
        y2: topRowY + rank * rowGap,
        stroke: TOKENS.ink,
        'stroke-width': 2.65,
        'stroke-linecap': 'round',
      }, svg);

      bars.push({
        rank,
        length,
        scrambledRow: scrambledRows[rank],
        sortedRow: rank,
        el: lineEl,
      });
    }

    /**
     * 根据累计时间计算每根横条在乱序行与有序行之间的错峰插值位置。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 划分四阶段时序：错峰归位排序 -> 阶梯有序驻留 -> 错峰重洗 -> 短暂乱序驻留
      const p = U.mod(elapsed, cycle) / cycle;

      for (let i = 0; i < barCount; i += 1) {
        const bar = bars[i];
        const stagger = (i / (barCount - 1)) * 0.14;
        let sortFactor = 0;
        let inMotion = 0;

        if (p < 0.42) {
          const local = U.clamp((p - stagger) / 0.26, 0, 1);
          sortFactor = U.easeInOutCubic(local);
          inMotion = Math.sin(Math.PI * local);
        } else if (p < 0.64) {
          sortFactor = 1;
          inMotion = 0;
        } else if (p < 0.94) {
          const reverseStagger = ((barCount - 1 - i) / (barCount - 1)) * 0.12;
          const local = U.clamp((p - 0.64 - reverseStagger) / 0.18, 0, 1);
          sortFactor = 1 - U.easeInOutCubic(local);
          inMotion = Math.sin(Math.PI * local);
        } else {
          sortFactor = 0;
          inMotion = 0;
        }

        // 3. 更新横条纵向坐标，并对正在交换移动的横条施加微灰层次区分
        const currentRow = U.lerp(bar.scrambledRow, bar.sortedRow, sortFactor);
        const y = topRowY + currentRow * rowGap;
        const movingDistance = Math.abs(bar.sortedRow - bar.scrambledRow);
        const shadeWeight = movingDistance > 0 ? inMotion * 0.55 : 0;

        U.setAttrs(bar.el, {
          y1: y.toFixed(2),
          y2: y.toFixed(2),
          stroke: U.lerpColor(TOKENS.ink, '#787872', shadeWeight),
        });
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'sort',
    index: '10',
    label: 'SORT',
    titleZh: '条形排序演算',
    summary: '8 根左对齐不等长圆角横条在纵向通道内错峰穿梭，将无序序列平滑归位为严谨的等差阶梯矩阵。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
