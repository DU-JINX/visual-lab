/**
 * Visual Lab 首页 WORK 07（Aura Clash UI）4 格轻量 Canvas 2D 实时缩略动效适配器。
 * 在首页零额外 WebGL 上下文开销的前提下，还原必杀按钮紫焰、双束对波、三阶能量槽与雷霆 Z 字斩四种招牌视觉语言。
 */
(function initAuraClashPreview(globalScope) {
  'use strict';

  const SIZE = 140;

  /**
   * 创建高分屏适配的轻量 Canvas 2D 缩略预览画布。
   *
   * @param {HTMLElement} container - 首页缩略预览格容器
   * @returns {{canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D}} 画布与 2D 渲染上下文
   */
  function createPreviewCanvas(container) {
    const dpr = Math.min(2, globalScope.devicePixelRatio || 1);
    const canvas = document.createElement('canvas');
    canvas.className = 'loader-canvas';
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.setAttribute('aria-hidden', 'true');
    container.innerHTML = '';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { canvas, ctx };
  }

  /**
   * 绘制圆角矩形路径辅助函数。
   *
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
   * @param {number} x - 左上角 X
   * @param {number} y - 左上角 Y
   * @param {number} w - 宽度
   * @param {number} h - 高度
   * @param {number} r - 圆角半径
   * @returns {void}
   */
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /**
   * 绘制折线闪电弧辅助函数。
   *
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D 上下文
   * @param {number} x1 - 起点 X
   * @param {number} y1 - 起点 Y
   * @param {number} x2 - 终点 X
   * @param {number} y2 - 终点 Y
   * @param {number} seed - 伪随机抖动种子
   * @param {number} jitter - 横向折角振幅
   * @param {string} strokeColor - 闪电外发光色
   * @returns {void}
   */
  function drawLightningArc(ctx, x1, y1, x2, y2, seed, jitter, strokeColor) {
    const segs = 6;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segs; i += 1) {
      const f = i / segs;
      const nx = x1 + (x2 - x1) * f;
      const ny = y1 + (y2 - y1) * f;
      const offset = Math.sin(seed * 19.3 + i * 7.1) * jitter;
      ctx.lineTo(nx + offset * 0.4, ny + offset);
    }
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3.2;
    ctx.shadowColor = strokeColor;
    ctx.shadowBlur = 10;
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.25;
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 缩略预览 1：蓄力必杀按钮（UNLEASH 紫焰爆气 + 冲击环）。
   *
   * @param {HTMLElement} container - 预览格容器
   * @returns {{render: function(number): void}} 遵循 Visual Lab 时钟协议的实例
   */
  function createButtonPreview(container) {
    const { ctx } = createPreviewCanvas(container);

    /**
     * 按流逝秒数渲染蓄力必杀按钮帧。
     *
     * @param {number} t - 流逝秒数
     * @returns {void}
     */
    function render(t) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cycle = (t % 2.4) / 2.4;
      const burst = cycle > 0.72 ? Math.sin(((cycle - 0.72) / 0.28) * Math.PI) : 0;

      // 1. 按钮背后跃动紫红气焰
      ctx.save();
      for (let i = 0; i < 7; i += 1) {
        const ratio = i / 6;
        const bx = 30 + ratio * 80;
        const sway = Math.sin(t * 7.5 + i * 1.4) * 5;
        const fh = 22 + Math.sin(t * 9.2 + i * 2.1) * 9 + burst * 18;
        const grad = ctx.createLinearGradient(bx, 74, bx + sway, 74 - fh);
        grad.addColorStop(0, 'rgba(123, 77, 255, 0.92)');
        grad.addColorStop(0.55, 'rgba(217, 70, 239, 0.78)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - 12, 74);
        ctx.quadraticCurveTo(bx - 4 + sway, 74 - fh * 0.65, bx + sway, 74 - fh);
        ctx.quadraticCurveTo(bx + 8 + sway, 74 - fh * 0.55, bx + 12, 74);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. 周期性冲击波光环
      if (burst > 0.02) {
        ctx.save();
        ctx.strokeStyle = `rgba(232, 121, 249, ${(1 - burst) * 0.85})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(SIZE / 2, 78, 18 + burst * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. 暗黑斜体胶囊按钮主体
      ctx.save();
      const scale = 1 + burst * 0.07;
      ctx.translate(SIZE / 2, 80);
      ctx.scale(scale, scale);
      roundRectPath(ctx, -46, -15, 92, 30, 10);
      const pillGrad = ctx.createLinearGradient(0, -15, 0, 15);
      pillGrad.addColorStop(0, '#2B1F4E');
      pillGrad.addColorStop(1, '#120E24');
      ctx.fillStyle = pillGrad;
      ctx.shadowColor = '#9333EA';
      ctx.shadowBlur = 12 + burst * 10;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#C084FC';
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 800 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('UNLEASH', 0, 1);
      ctx.restore();
    }

    return { render };
  }

  /**
   * 缩略预览 2：双束能量对波滑块（冰蓝光束 vs 炽焰光束中心激撞）。
   *
   * @param {HTMLElement} container - 预览格容器
   * @returns {{render: function(number): void}} 遵循 Visual Lab 时钟协议的实例
   */
  function createSliderPreview(container) {
    const { ctx } = createPreviewCanvas(container);

    /**
     * 按流逝秒数渲染双束能量对波帧。
     *
     * @param {number} t - 流逝秒数
     * @returns {void}
     */
    function render(t) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cy = SIZE / 2;
      const clashX = SIZE / 2 + Math.sin(t * 2.1) * 24;
      const pulse = 1 + Math.sin(t * 16) * 0.16;

      // 1. 左侧紫蓝能量光束
      ctx.save();
      const leftGrad = ctx.createLinearGradient(12, cy, clashX, cy);
      leftGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      leftGrad.addColorStop(1, 'rgba(139, 92, 246, 0.95)');
      ctx.fillStyle = leftGrad;
      ctx.shadowColor = '#7C3AED';
      ctx.shadowBlur = 14;
      roundRectPath(ctx, 12, cy - 7 * pulse, Math.max(8, clashX - 12), 14 * pulse, 7);
      ctx.fill();

      // 2. 右侧赤金能量光束
      const rightGrad = ctx.createLinearGradient(clashX, cy, SIZE - 12, cy);
      rightGrad.addColorStop(0, 'rgba(244, 63, 94, 0.95)');
      rightGrad.addColorStop(1, 'rgba(251, 191, 36, 0.35)');
      ctx.fillStyle = rightGrad;
      ctx.shadowColor = '#F43F5E';
      ctx.shadowBlur = 14;
      roundRectPath(ctx, clashX, cy - 7 * pulse, Math.max(8, SIZE - 12 - clashX), 14 * pulse, 7);
      ctx.fill();

      // 3. 白色高光芯线
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(14, cy - 2, SIZE - 28, 4);

      // 4. 对波碰撞核心与电弧火花
      const coreGrad = ctx.createRadialGradient(clashX, cy, 2, clashX, cy, 22);
      coreGrad.addColorStop(0, '#FFFFFF');
      coreGrad.addColorStop(0.45, 'rgba(232, 121, 249, 0.92)');
      coreGrad.addColorStop(1, 'rgba(123, 77, 255, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(clashX, cy, 22 * pulse, 0, Math.PI * 2);
      ctx.fill();

      const stepSeed = Math.floor(t * 12);
      drawLightningArc(ctx, clashX, cy, clashX - 16, cy - 22, stepSeed, 5, '#38BDF8');
      drawLightningArc(ctx, clashX, cy, clashX + 18, cy + 20, stepSeed + 3, 5, '#FB7185');
      ctx.restore();
    }

    return { render };
  }

  /**
   * 缩略预览 3：三阶爆气能量槽（充能爬升至 LV.3 MAX 雷暴爆发）。
   *
   * @param {HTMLElement} container - 预览格容器
   * @returns {{render: function(number): void}} 遵循 Visual Lab 时钟协议的实例
   */
  function createMeterPreview(container) {
    const { ctx } = createPreviewCanvas(container);

    /**
     * 按流逝秒数渲染三阶爆气能量槽帧。
     *
     * @param {number} t - 流逝秒数
     * @returns {void}
     */
    function render(t) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cy = 78;
      const barX = 16;
      const barW = SIZE - 32;
      const barH = 18;
      const phase = (t % 3.2) / 3.2;
      const fillRatio = phase < 0.72 ? phase / 0.72 : 1;
      const isMax = fillRatio >= 0.98;

      // 1. 能量槽底框
      ctx.save();
      roundRectPath(ctx, barX, cy - barH / 2, barW, barH, 9);
      ctx.fillStyle = '#18142B';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isMax ? '#E879F9' : 'rgba(167, 139, 250, 0.45)';
      ctx.stroke();

      // 2. 动态充能槽与三段刻度
      const fw = Math.max(10, barW * fillRatio);
      roundRectPath(ctx, barX + 2, cy - barH / 2 + 2, Math.max(6, fw - 4), barH - 4, 7);
      const fillGrad = ctx.createLinearGradient(barX, cy, barX + fw, cy);
      fillGrad.addColorStop(0, '#6366F1');
      fillGrad.addColorStop(0.6, '#A855F7');
      fillGrad.addColorStop(1, isMax ? '#FEF08A' : '#F472B6');
      ctx.fillStyle = fillGrad;
      ctx.shadowColor = isMax ? '#E879F9' : '#8B5CF6';
      ctx.shadowBlur = isMax ? 16 : 8;
      ctx.fill();

      // 3. 顶部跃动气焰与满槽雷电
      ctx.shadowBlur = 0;
      const flameCount = Math.max(2, Math.floor(fillRatio * 7));
      for (let i = 0; i < flameCount; i += 1) {
        const fx = barX + 10 + (i / 6) * (fw - 14);
        const fh = 12 + fillRatio * 18 + Math.sin(t * 11 + i * 1.9) * 6;
        const g = ctx.createLinearGradient(fx, cy - 8, fx, cy - 8 - fh);
        g.addColorStop(0, 'rgba(168, 85, 247, 0.9)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(fx - 7, cy - 8);
        ctx.quadraticCurveTo(fx + Math.sin(t * 9 + i) * 4, cy - 8 - fh, fx + 7, cy - 8);
        ctx.fill();
      }

      if (isMax) {
        const seed = Math.floor(t * 14);
        drawLightningArc(ctx, barX + 8, cy - 22, barX + barW - 8, cy - 12, seed, 6, '#38BDF8');
      }

      // 4. 觉醒等级标识文字
      const lvLabel = fillRatio < 0.34 ? 'LV.1' : fillRatio < 0.68 ? 'LV.2' : 'LV.3 MAX';
      ctx.fillStyle = isMax ? '#FEF08A' : '#D8B4FE';
      ctx.font = 'italic 800 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(lvLabel, barX, cy + 28);
      ctx.restore();
    }

    return { render };
  }

  /**
   * 缩略预览 4：雷霆 Z 字斩复制栏（暗黑命令条 + 高亮 Z 字雷刃斩击）。
   *
   * @param {HTMLElement} container - 预览格容器
   * @returns {{render: function(number): void}} 遵循 Visual Lab 时钟协议的实例
   */
  function createCopyPreview(container) {
    const { ctx } = createPreviewCanvas(container);

    /**
     * 按流逝秒数渲染雷霆 Z 字斩帧。
     *
     * @param {number} t - 流逝秒数
     * @returns {void}
     */
    function render(t) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cy = SIZE / 2;
      const cycle = (t % 2.2) / 2.2;
      const slashAlpha = cycle < 0.65 ? Math.sin((cycle / 0.65) * Math.PI) : 0.15;

      // 1. 底部命令栏载体
      ctx.save();
      roundRectPath(ctx, 16, cy - 13, SIZE - 32, 26, 8);
      ctx.fillStyle = '#18142C';
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.stroke();

      ctx.fillStyle = '#C4B5FD';
      ctx.font = '600 10px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('$ aura', 25, cy);

      roundRectPath(ctx, SIZE - 54, cy - 8, 32, 16, 5);
      ctx.fillStyle = '#7C3AED';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 8.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COPY', SIZE - 38, cy + 0.5);

      // 2. Z 字雷霆斩击轨迹
      const zPts = [
        [34, 34],
        [106, 38],
        [38, 102],
        [108, 106],
      ];
      ctx.globalAlpha = Math.max(0.2, slashAlpha);
      ctx.beginPath();
      ctx.moveTo(zPts[0][0], zPts[0][1]);
      for (let i = 1; i < zPts.length; i += 1) {
        ctx.lineTo(zPts[i][0], zPts[i][1]);
      }
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 7;
      ctx.shadowColor = '#A855F7';
      ctx.shadowBlur = 18;
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.shadowBlur = 6;
      ctx.stroke();

      const seed = Math.floor(t * 15);
      if (slashAlpha > 0.45) {
        drawLightningArc(ctx, 106, 38, 38, 102, seed, 5.5, '#38BDF8');
      }
      ctx.restore();
    }

    return { render };
  }

  const REGISTRY_MAP = new Map([
    ['aura-button', { id: 'aura-button', create: createButtonPreview }],
    ['aura-slider', { id: 'aura-slider', create: createSliderPreview }],
    ['aura-meter', { id: 'aura-meter', create: createMeterPreview }],
    ['aura-copy', { id: 'aura-copy', create: createCopyPreview }],
  ]);

  globalScope.AuraClashPreviewRegistry = Object.freeze({
    /**
     * 按预览模块 ID 获取对应的 Aura Clash 首页缩略预览定义。
     *
     * @param {string} id - 预览标识（aura-button / aura-slider / aura-meter / aura-copy）
     * @returns {{id: string, create: function(HTMLElement): {render: function(number): void}}|undefined} 定义对象
     */
    getById(id) {
      return REGISTRY_MAP.get(id);
    },
  });
}(window));
