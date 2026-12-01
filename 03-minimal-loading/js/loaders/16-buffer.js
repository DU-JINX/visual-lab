/**
 * Loader 16 — BUFFER（4×4 圆角矩阵乱序缓冲与按列冲刷）
 * 16 个浅银圆角槽位先按伪随机数据包顺序逐格弹入填满，满载驻留后自左向右逐列整洁释放。
 */
(function registerBufferLoader(globalScope) {
  'use strict';

  /**
   * 创建 16 BUFFER 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染实例
   */
  function create(container) {
    const U = window.MinimalSvgUtils;
    const { TOKENS } = U;
    const gridCount = 4;
    const cellSize = 9.8;
    const gap = 3.4;
    const totalSpan = gridCount * cellSize + (gridCount - 1) * gap;
    const startX = TOKENS.centerX - totalSpan / 2;
    const startY = TOKENS.centerY - totalSpan / 2;
    const cycle = 3.2;

    // 乱序数据包到达序号表（单元格索引 -> 到达顺序 0..15）
    const arrivalRankByCell = [
      6, 0, 9, 13,
      2, 11, 1, 8,
      15, 5, 12, 3,
      10, 14, 4, 7,
    ];

    // 1. 初始化 16 个固定浅灰槽框与可缩放的实心黑块
    const svg = U.createRootSvg(container, '16 BUFFER Loader');
    const slotGroup = U.createEl('g', {}, svg);
    const fillGroup = U.createEl('g', {}, svg);
    const cells = [];

    for (let row = 0; row < gridCount; row += 1) {
      for (let col = 0; col < gridCount; col += 1) {
        const cellIdx = row * gridCount + col;
        const x = startX + col * (cellSize + gap);
        const y = startY + row * (cellSize + gap);
        const cellCx = x + cellSize / 2;
        const cellCy = y + cellSize / 2;

        U.createEl('rect', {
          x: x.toFixed(2),
          y: y.toFixed(2),
          width: cellSize,
          height: cellSize,
          rx: 2.1,
          ry: 2.1,
          stroke: TOKENS.track,
          'stroke-width': 1.0,
        }, slotGroup);

        const fillRect = U.createEl('rect', {
          x: x.toFixed(2),
          y: y.toFixed(2),
          width: cellSize,
          height: cellSize,
          rx: 2.1,
          ry: 2.1,
          fill: '#181815',
        }, fillGroup);

        cells.push({
          col,
          row,
          arrivalRank: arrivalRankByCell[cellIdx],
          cx: cellCx,
          cy: cellCy,
          baseSize: cellSize,
          el: fillRect,
        });
      }
    }

    /**
     * 根据累计时间驱动乱序填充、满仓保持与按列顺序排空三个阶段。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 0~52% 乱序包到达填满；52%~70% 满缓冲保持；70%~90% 自左向右按列排空；90%~100% 空槽待命
      const p = U.mod(elapsed, cycle) / cycle;

      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        let scale = 0;

        if (p < 0.52) {
          const trigger = (cell.arrivalRank / 16) * 0.42;
          const local = U.clamp((p - trigger) / 0.095, 0, 1);
          scale = U.easeOutCubic(local);
        } else if (p < 0.7) {
          scale = 1;
        } else if (p < 0.9) {
          const colTrigger = 0.7 + cell.col * 0.036;
          const local = U.clamp((p - colTrigger) / 0.085, 0, 1);
          scale = 1 - U.easeInOutCubic(local);
        } else {
          scale = 0;
        }

        // 3. 围绕每个单元格自身几何中心缩放实心圆角方块
        if (scale <= 0.02) {
          cell.el.setAttribute('opacity', '0');
        } else {
          const size = cell.baseSize * scale;
          const radius = Math.min(2.1, size * 0.24);
          U.setAttrs(cell.el, {
            x: (cell.cx - size / 2).toFixed(2),
            y: (cell.cy - size / 2).toFixed(2),
            width: size.toFixed(2),
            height: size.toFixed(2),
            rx: radius.toFixed(2),
            ry: radius.toFixed(2),
            opacity: '1',
          });
        }
      }
    }

    return { render };
  }

  globalScope.MinimalLoaderRegistry.register({
    id: 'buffer',
    index: '16',
    label: 'BUFFER',
    titleZh: '矩阵缓冲吞吐',
    summary: '模拟网络分片缓冲区的真实生命周期：16 个槽位先以离散乱序逐块接收数据直至满仓，随后自左向右按列顺序清空释放。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
