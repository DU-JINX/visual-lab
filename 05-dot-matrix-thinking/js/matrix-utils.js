/**
 * 05 Dot-Matrix Thinking — OLED 点阵渲染引擎与多主题色板工具库。
 * 零外部依赖，支持 5×5 / 7×7 / 9×9 动态点阵密度、6 组霓虹色系、暗黑/暖石双主题及极简单色模式。
 */
(function initDotMatrixUtils(globalScope) {
  'use strict';

  /**
   * 6 组霓虹色系定义（分别提供暗底流光色与浅底高对比墨色）。
   */
  const PALETTES = {
    crimson: {
      dark: { active: '#FF4572', core: '#FFC1D0', glow: 'rgba(255, 69, 114, 0.52)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#E11D48', core: '#9F1239', glow: 'rgba(225, 29, 72, 0.22)', off: 'rgba(26, 26, 23, 0.09)' },
    },
    cyan: {
      dark: { active: '#22D3EE', core: '#CFFAFE', glow: 'rgba(34, 211, 238, 0.52)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#0284C7', core: '#075985', glow: 'rgba(2, 132, 199, 0.22)', off: 'rgba(26, 26, 23, 0.09)' },
    },
    emerald: {
      dark: { active: '#22C55E', core: '#BBF7D0', glow: 'rgba(34, 197, 94, 0.5)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#059669', core: '#065F46', glow: 'rgba(5, 150, 105, 0.22)', off: 'rgba(26, 26, 23, 0.09)' },
    },
    violet: {
      dark: { active: '#A855F7', core: '#F3E8FF', glow: 'rgba(168, 85, 247, 0.52)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#7C3AED', core: '#4C1D95', glow: 'rgba(124, 58, 237, 0.22)', off: 'rgba(26, 26, 23, 0.09)' },
    },
    amber: {
      dark: { active: '#F59E0B', core: '#FEF3C7', glow: 'rgba(245, 158, 11, 0.52)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#D97706', core: '#92400E', glow: 'rgba(217, 119, 6, 0.22)', off: 'rgba(26, 26, 23, 0.09)' },
    },
    magenta: {
      dark: { active: '#EC4899', core: '#FCE7F3', glow: 'rgba(236, 72, 153, 0.52)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#DB2777', core: '#831843', glow: 'rgba(219, 39, 119, 0.22)', off: 'rgba(26, 26, 23, 0.09)' },
    },
    mono: {
      dark: { active: '#F4F3EE', core: '#FFFFFF', glow: 'rgba(244, 243, 238, 0.34)', off: 'rgba(255, 255, 255, 0.08)' },
      light: { active: '#1A1A17', core: '#000000', glow: 'rgba(26, 26, 23, 0.14)', off: 'rgba(26, 26, 23, 0.09)' },
    },
  };

  /** @type {{ theme: 'dark'|'light', colorMode: 'neon'|'mono', gridSize: 5|7|9 }} */
  const visualConfig = {
    theme: 'dark',
    colorMode: 'neon',
    gridSize: 7,
  };

  /**
   * 获取当前点阵全局配置副本。
   *
   * @returns {{ theme: 'dark'|'light', colorMode: 'neon'|'mono', gridSize: number }} 当前配置
   */
  function getConfig() {
    return {
      theme: visualConfig.theme,
      colorMode: visualConfig.colorMode,
      gridSize: visualConfig.gridSize,
    };
  }

  /**
   * 切换全局深浅主题。
   *
   * @param {'dark'|'light'} theme - 目标主题
   * @returns {void}
   */
  function setTheme(theme) {
    visualConfig.theme = theme === 'light' ? 'light' : 'dark';
  }

  /**
   * 切换全局色彩模式（neon 多色霓虹 / mono 极简单色）。
   *
   * @param {'neon'|'mono'} mode - 目标色彩模式
   * @returns {void}
   */
  function setColorMode(mode) {
    visualConfig.colorMode = mode === 'mono' ? 'mono' : 'neon';
  }

  /**
   * 切换全局点阵网格尺寸（5 / 7 / 9）。
   *
   * @param {number} size - 网格边长点数
   * @returns {void}
   */
  function setGridSize(size) {
    if (size === 5 || size === 7 || size === 9) {
      visualConfig.gridSize = size;
    }
  }

  /**
   * 按色系键名与当前主题获取点阵渲染色板。
   *
   * @param {string} paletteKey - 色系键名（crimson/cyan/emerald/violet/amber/magenta）
   * @param {object} [override] - 可选覆盖配置
   * @returns {{ active: string, core: string, glow: string, off: string }} 色板对象
   */
  function resolvePalette(paletteKey, override) {
    const themeKey = (override && override.theme) || visualConfig.theme;
    const modeKey = (override && override.colorMode) || visualConfig.colorMode;
    const key = modeKey === 'mono' ? 'mono' : (PALETTES[paletteKey] ? paletteKey : 'cyan');
    return PALETTES[key][themeKey] || PALETTES.cyan.dark;
  }

  /**
   * 将数值限制在 [min, max] 区间内。
   *
   * @param {number} value - 输入值
   * @param {number} min - 下界
   * @param {number} max - 上界
   * @returns {number} 裁剪结果
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * 绘制圆角微矩阵单元，兼容所有现代浏览器。
   *
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
   * @param {number} x - 左上角 X
   * @param {number} y - 左上角 Y
   * @param {number} size - 边长
   * @param {number} radius - 圆角半径
   * @returns {void}
   */
  function fillRoundedCell(ctx, x, y, size, radius) {
    const r = Math.min(radius, size * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + size - r, y);
    ctx.quadraticCurveTo(x + size, y, x + size, y + r);
    ctx.lineTo(x + size, y + size - r);
    ctx.quadraticCurveTo(x + size, y + size, x + size - r, y + size);
    ctx.lineTo(x + r, y + size);
    ctx.quadraticCurveTo(x, y + size, x, y + size - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * 为指定容器创建并挂载高性能 Canvas 2D OLED 点阵渲染器。
   *
   * @param {HTMLElement} container - 目标 DOM 容器
   * @param {function(number, number, number, number): number} computeFn - 策略函数 (row, col, N, t) => energy [0..1]
   * @param {string} paletteKey - 霓虹色系键名
   * @param {object} [options] - 可选覆盖项（theme, colorMode, gridSize）
   * @returns {{ render: function(number): void, destroy: function(): void, canvas: HTMLCanvasElement }} 渲染实例
   */
  function createMatrixRenderer(container, computeFn, paletteKey, options = {}) {
    // 1. 清空容器并挂载自适应 Canvas
    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.className = 'loader-canvas matrix-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const state = { w: 0, h: 0 };

    /**
     * 同步高分屏缓冲区尺寸。
     *
     * @returns {void}
     */
    function syncSize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nw = Math.round(rect.width);
      const nh = Math.round(rect.height);
      if (nw === state.w && nh === state.h && canvas.width === Math.round(nw * dpr)) {
        return;
      }
      state.w = nw;
      state.h = nh;
      canvas.width = Math.round(nw * dpr);
      canvas.height = Math.round(nh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(canvas);
    }
    window.addEventListener('resize', syncSize);
    syncSize();

    // 2. 返回每帧重绘的 render(elapsedSeconds) 契约接口
    return {
      canvas,
      render(elapsedSeconds) {
        syncSize();
        if (state.w < 8 || state.h < 8) {
          return;
        }
        const cfg = getConfig();
        const N = options.gridSize || cfg.gridSize;
        const pal = resolvePalette(paletteKey, options);
        const isDark = ((options.theme || cfg.theme) !== 'light');

        ctx.clearRect(0, 0, state.w, state.h);

        // 计算正方形点阵布局参数
        const pad = Math.min(state.w, state.h) * 0.13;
        const boardSize = Math.min(state.w, state.h) - pad * 2;
        const step = boardSize / N;
        const startX = (state.w - boardSize) / 2;
        const startY = (state.h - boardSize) / 2;
        const baseDot = step * 0.54;
        const maxDot = step * 0.78;

        // 逐格计算能量并绘制暗底灯珠 + 霓虹光晕 + 亮芯
        for (let r = 0; r < N; r += 1) {
          for (let c = 0; c < N; c += 1) {
            const raw = computeFn(r, c, N, elapsedSeconds);
            const level = clamp(Number.isFinite(raw) ? raw : 0, 0, 1);
            const shaped = Math.pow(level, 1.55);

            const cx = startX + (c + 0.5) * step;
            const cy = startY + (r + 0.5) * step;
            const cellSize = baseDot + (maxDot - baseDot) * shaped;
            const cornerR = cellSize * 0.34;

            // (a) 底层熄灭灯珠底座
            ctx.fillStyle = pal.off;
            ctx.globalAlpha = 1;
            fillRoundedCell(ctx, cx - baseDot * 0.5, cy - baseDot * 0.5, baseDot, baseDot * 0.34);

            // (b) 暗黑模式下的外层柔光 Bloom
            if (shaped > 0.22 && isDark) {
              ctx.beginPath();
              ctx.fillStyle = pal.glow;
              ctx.globalAlpha = shaped * 0.45;
              ctx.arc(cx, cy, cellSize * 0.96, 0, Math.PI * 2);
              ctx.fill();
            }

            // (c) 主体点亮色块
            if (shaped > 0.04) {
              ctx.fillStyle = pal.active;
              ctx.globalAlpha = 0.12 + shaped * 0.88;
              fillRoundedCell(ctx, cx - cellSize * 0.5, cy - cellSize * 0.5, cellSize, cornerR);
            }

            // (d) 峰值白热高光内芯
            if (shaped > 0.62) {
              const coreSize = cellSize * 0.46;
              ctx.fillStyle = pal.core;
              ctx.globalAlpha = (shaped - 0.62) / 0.38 * (isDark ? 0.92 : 0.48);
              fillRoundedCell(ctx, cx - coreSize * 0.5, cy - coreSize * 0.5, coreSize, coreSize * 0.38);
            }
          }
        }
        ctx.globalAlpha = 1;
      },
      destroy() {
        if (resizeObserver) {
          resizeObserver.disconnect();
        }
        window.removeEventListener('resize', syncSize);
      },
    };
  }

  globalScope.DotMatrixUtils = Object.freeze({
    PALETTES,
    getConfig,
    setTheme,
    setColorMode,
    setGridSize,
    resolvePalette,
    clamp,
    fillRoundedCell,
    createMatrixRenderer,
  });
}(window));
