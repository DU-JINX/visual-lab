/**
 * 04 Thinking Orbs — 纯 Canvas 2D 数学投影、主题配色与弹性交互公共工具库。
 * 零外部依赖，兼容 file:// 直开与现代浏览器，供全部 9 款 AI 思考球与独立导出代码复用。
 */
(function initOrbUtils(globalScope) {
  'use strict';

  /**
   * 支持的双主题（暗黑原版 / 暖石浅色）与双配色模式（极简单色 / 流光强调）色板定义。
   */
  const THEMES = {
    dark: {
      mono: {
        primary: '#F4F3EE',
        secondary: '#A6A49E',
        accent: '#FFFFFF',
        glow: 'rgba(244, 243, 238, 0.28)',
        line: 'rgba(244, 243, 238, 0.36)',
        surface: '#0B0B10',
      },
      accent: {
        primary: '#67E8F9',
        secondary: '#A78BFA',
        accent: '#34D399',
        glow: 'rgba(103, 232, 249, 0.34)',
        line: 'rgba(167, 139, 250, 0.42)',
        surface: '#0B0B10',
      },
    },
    light: {
      mono: {
        primary: '#181816',
        secondary: '#6B6B63',
        accent: '#0A0A09',
        glow: 'rgba(24, 24, 22, 0.14)',
        line: 'rgba(24, 24, 22, 0.3)',
        surface: '#F6F7F2',
      },
      accent: {
        primary: '#EA580C',
        secondary: '#2563EB',
        accent: '#059669',
        glow: 'rgba(234, 88, 12, 0.22)',
        line: 'rgba(37, 99, 235, 0.32)',
        surface: '#F6F7F2',
      },
    },
  };

  /** @type {{ theme: 'dark'|'light', variant: 'dots'|'contour', colorMode: 'mono'|'accent' }} */
  const visualConfig = {
    theme: 'dark',
    variant: 'dots',
    colorMode: 'mono',
  };

  /**
   * 获取当前全局视觉配置副本。
   *
   * @returns {{ theme: 'dark'|'light', variant: 'dots'|'contour', colorMode: 'mono'|'accent' }} 当前视觉配置
   */
  function getConfig() {
    return {
      theme: visualConfig.theme,
      variant: visualConfig.variant,
      colorMode: visualConfig.colorMode,
    };
  }

  /**
   * 更新全局主题（dark / light）。
   *
   * @param {'dark'|'light'} theme - 目标主题名
   * @returns {void}
   */
  function setTheme(theme) {
    visualConfig.theme = theme === 'light' ? 'light' : 'dark';
  }

  /**
   * 更新全局绘制形态（dots 点阵 / contour 等高线描边）。
   *
   * @param {'dots'|'contour'} variant - 目标形态
   * @returns {void}
   */
  function setVariant(variant) {
    visualConfig.variant = variant === 'contour' ? 'contour' : 'dots';
  }

  /**
   * 更新全局色彩模式（mono 极简单色 / accent 流光强调）。
   *
   * @param {'mono'|'accent'} mode - 目标色彩模式
   * @returns {void}
   */
  function setColorMode(mode) {
    visualConfig.colorMode = mode === 'accent' ? 'accent' : 'mono';
  }

  /**
   * 根据当前主题与色彩模式返回对应色板，支持实例级覆盖。
   *
   * @param {object} [override] - 可选的实例级配置覆盖
   * @param {'dark'|'light'} [override.theme] - 覆盖主题
   * @param {'mono'|'accent'} [override.colorMode] - 覆盖配色
   * @returns {{ primary: string, secondary: string, accent: string, glow: string, line: string, surface: string }} 色板对象
   */
  function getPalette(override) {
    const themeKey = (override && override.theme) || visualConfig.theme;
    const modeKey = (override && override.colorMode) || visualConfig.colorMode;
    const themeGroup = THEMES[themeKey] || THEMES.dark;
    return themeGroup[modeKey] || themeGroup.mono;
  }

  /**
   * 将数值限制在 [min, max] 区间内。
   *
   * @param {number} value - 输入值
   * @param {number} min - 下界
   * @param {number} max - 上界
   * @returns {number} 裁剪后的结果
   */
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * 线性插值。
   *
   * @param {number} a - 起点
   * @param {number} b - 终点
   * @param {number} t - 插值权重 [0, 1]
   * @returns {number} 插值结果
   */
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * 正弦缓入缓出曲线。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动结果
   */
  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;
  }

  /**
   * 三次缓出曲线。
   *
   * @param {number} t - 归一化进度 [0, 1]
   * @returns {number} 缓动结果
   */
  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  /**
   * 围绕 X/Y 轴旋转三维单位点并输出透视/正交混合投影坐标。
   *
   * @param {number} x - 三维 X 坐标
   * @param {number} y - 三维 Y 坐标
   * @param {number} z - 三维 Z 坐标
   * @param {number} rotY - 绕 Y 轴旋转弧度
   * @param {number} rotX - 绕 X 轴倾角弧度
   * @returns {{ x: number, y: number, z: number, scale: number }} 投影后坐标与景深缩放
   */
  function rotate3D(x, y, z, rotY, rotX) {
    const cy = Math.cos(rotY);
    const sy = Math.sin(rotY);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;

    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;

    const perspective = 3.2 / (3.2 - z2 * 0.55);
    return {
      x: x1 * perspective,
      y: y2 * perspective,
      z: z2,
      scale: perspective,
    };
  }

  /**
   * 生成均匀分布的 Fibonacci 球面采样点集合。
   *
   * @param {number} count - 采样点数量
   * @returns {Array<{ x: number, y: number, z: number, lon: number, lat: number }>} 球面单位向量列表
   */
  function createFibonacciSphere(count) {
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i += 1) {
      const y = count > 1 ? 1 - (i / (count - 1)) * 2 : 0;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      points.push({
        x,
        y,
        z,
        lon: Math.atan2(z, x),
        lat: Math.asin(clamp(y, -1, 1)),
      });
    }
    return points;
  }

  /**
   * 采样规则多边形或圆的轮廓点（用于 Shaping 形变插值）。
   *
   * @param {number} sides - 边数（0 表示正圆，3 三角，4 正方，6 六边）
   * @param {number} sampleCount - 输出采样点总数
   * @param {number} [rotation=-Math.PI/2] - 起始旋转角（弧度）
   * @returns {Array<{ x: number, y: number }>} 归一化二维轮廓点数组
   */
  function sampleRegularShape(sides, sampleCount, rotation = -Math.PI / 2) {
    const pts = [];
    if (sides < 3) {
      for (let i = 0; i < sampleCount; i += 1) {
        const a = rotation + (i / sampleCount) * Math.PI * 2;
        pts.push({ x: Math.cos(a), y: Math.sin(a) });
      }
      return pts;
    }

    const vertices = [];
    for (let v = 0; v < sides; v += 1) {
      const a = rotation + (v / sides) * Math.PI * 2;
      vertices.push({ x: Math.cos(a), y: Math.sin(a) });
    }

    for (let i = 0; i < sampleCount; i += 1) {
      const progress = (i / sampleCount) * sides;
      const edgeIdx = Math.floor(progress) % sides;
      const localT = progress - Math.floor(progress);
      const v0 = vertices[edgeIdx];
      const v1 = vertices[(edgeIdx + 1) % sides];
      pts.push({
        x: lerp(v0.x, v1.x, localT),
        y: lerp(v0.y, v1.y, localT),
      });
    }
    return pts;
  }

  /**
   * 对屏幕坐标施加鼠标悬停弹性排斥力（模拟 Schoolees/thinking-orbs 的交互拨动）。
   *
   * @param {number} px - 点屏幕 X
   * @param {number} py - 点屏幕 Y
   * @param {{ x: number, y: number, strength: number }} pointer - 当前指针状态
   * @param {number} radius - 影响半径（像素）
   * @returns {{ x: number, y: number }} 偏移后的坐标
   */
  function applyPointerRepel(px, py, pointer, radius) {
    if (!pointer || pointer.strength < 0.008) {
      return { x: px, y: py };
    }
    const dx = px - pointer.x;
    const dy = py - pointer.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.001 && dist < radius) {
      const falloff = 1 - dist / radius;
      const push = falloff * falloff * radius * 0.32 * pointer.strength;
      return {
        x: px + (dx / dist) * push,
        y: py + (dy / dist) * push,
      };
    }
    return { x: px, y: py };
  }

  /**
   * 为容器挂载高分屏自适应 Canvas 2D 画布，并绑定弹性指针交互与 ResizeObserver。
   *
   * @param {HTMLElement} container - 目标挂载容器
   * @param {function(object, number): void} drawFn - 帧绘制策略函数，接收 (contextState, elapsedSeconds)
   * @param {object} [options] - 可选配置（sizePreset: 'compact'|'standard', interactive, overrideTheme, overrideVariant, overrideColorMode）
   * @returns {{ render: function(number): void, destroy: function(): void, canvas: HTMLCanvasElement }} 可驱动的动效实例
   */
  function createOrbCanvas(container, drawFn, options = {}) {
    // 1. 清空容器并创建高清 Canvas 元素
    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.className = 'loader-canvas orb-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const interactive = options.interactive !== false;
    const state = {
      canvas,
      ctx,
      w: 0,
      h: 0,
      dpr: 1,
      sizePreset: options.sizePreset || 'standard',
      override: {
        theme: options.theme || null,
        variant: options.variant || null,
        colorMode: options.colorMode || null,
      },
      pointer: { x: 0, y: 0, active: false, strength: 0 },
      lastElapsed: 0,
    };

    /**
     * 按容器最新布局尺寸同步 DPR 缓冲区，保证 Retina 屏锐利无模糊。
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
      state.dpr = dpr;
      canvas.width = Math.round(nw * dpr);
      canvas.height = Math.round(nh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // 2. 绑定悬停/拖拽弹性指针交互
    function onPointerMove(event) {
      const rect = canvas.getBoundingClientRect();
      state.pointer.x = event.clientX - rect.left;
      state.pointer.y = event.clientY - rect.top;
      state.pointer.active = true;
    }

    function onPointerLeave() {
      state.pointer.active = false;
    }

    if (interactive) {
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerleave', onPointerLeave);
    }

    // 3. 监听容器尺寸变更以兼容弹窗缩放与网格重排
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(canvas);
    }
    window.addEventListener('resize', syncSize);
    syncSize();

    // 4. 返回标准 render(elapsedSeconds) 契约对象
    return {
      canvas,
      render(elapsedSeconds) {
        syncSize();
        if (state.w < 8 || state.h < 8) {
          return;
        }
        const dt = clamp(Math.abs(elapsedSeconds - state.lastElapsed), 0.004, 0.06);
        state.lastElapsed = elapsedSeconds;
        const targetStrength = state.pointer.active ? 1 : 0;
        state.pointer.strength += (targetStrength - state.pointer.strength) * Math.min(1, dt * 11);

        const cfg = getConfig();
        const activeVariant = state.override.variant || cfg.variant;
        const activePalette = getPalette({
          theme: state.override.theme || cfg.theme,
          colorMode: state.override.colorMode || cfg.colorMode,
        });

        ctx.clearRect(0, 0, state.w, state.h);
        drawFn(
          {
            ctx,
            w: state.w,
            h: state.h,
            cx: state.w / 2,
            cy: state.h / 2,
            radius: Math.min(state.w, state.h) * (state.sizePreset === 'compact' ? 0.42 : 0.38),
            isCompact: state.sizePreset === 'compact' || Math.min(state.w, state.h) <= 34,
            variant: activeVariant,
            palette: activePalette,
            pointer: state.pointer,
          },
          elapsedSeconds
        );
        ctx.globalAlpha = 1;
      },
      destroy() {
        if (interactive) {
          canvas.removeEventListener('pointermove', onPointerMove);
          canvas.removeEventListener('pointerleave', onPointerLeave);
        }
        if (resizeObserver) {
          resizeObserver.disconnect();
        }
        window.removeEventListener('resize', syncSize);
      },
    };
  }

  /**
   * 按景深排序绘制点阵集合，自动兼顾高密度大球态与极简 20px 行内态的视觉清晰度。
   *
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
   * @param {Array<{ x: number, y: number, z: number, r: number, alpha: number, color: string, glow?: number }>} dots - 点阵数组
   * @param {string} glowColor - 柔和光晕色
   * @returns {void}
   */
  function drawSortedDots(ctx, dots, glowColor) {
    dots.sort((a, b) => a.z - b.z);
    for (let i = 0; i < dots.length; i += 1) {
      const d = dots[i];
      if (d.glow && d.glow > 0.15) {
        ctx.beginPath();
        ctx.fillStyle = glowColor;
        ctx.globalAlpha = clamp(d.alpha * d.glow * 0.65, 0, 0.55);
        ctx.arc(d.x, d.y, d.r * 2.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.fillStyle = d.color;
      ctx.globalAlpha = clamp(d.alpha, 0.06, 1);
      ctx.arc(d.x, d.y, Math.max(0.65, d.r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  globalScope.OrbUtils = Object.freeze({
    THEMES,
    getConfig,
    setTheme,
    setVariant,
    setColorMode,
    getPalette,
    clamp,
    lerp,
    easeInOutSine,
    easeOutCubic,
    rotate3D,
    createFibonacciSphere,
    sampleRegularShape,
    applyPointerRepel,
    createOrbCanvas,
    drawSortedDots,
  });
}(window));
