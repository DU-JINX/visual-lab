/**
 * 05 Dot-Matrix Thinking — 单模块零依赖 HTML 导出生成器。
 * 一键将 36 款点阵思考动效中的任意一款连同当前主题、色彩模式与点阵密度（5×5 / 7×7 / 9×9）打包为独立 HTML。
 */
(function initDotMatrixSnippetBuilder(globalScope) {
  'use strict';

  /**
   * 为指定点阵动效生成完整可运行的零依赖单文件 HTML。
   *
   * @param {object} def - DotMatrixRegistry 中的动效定义
   * @param {{ theme: 'dark'|'light', colorMode: 'neon'|'mono', gridSize: number }} config - 当前视觉配置
   * @returns {string} 单文件 HTML 源码
   */
  function buildStandaloneHtml(def, config) {
    // 1. 提取当前策略 compute 函数与锁定色板参数
    const isLight = config.theme === 'light';
    const gridSize = config.gridSize || 7;
    const pal = globalScope.DotMatrixUtils.resolvePalette(def.paletteKey, config);
    const rawCompute = def.compute.toString().trim();
    const computeFnSource = rawCompute.startsWith('function') || rawCompute.startsWith('(')
      ? rawCompute
      : `function ${rawCompute}`;

    const pageBg = isLight ? '#E7E6E0' : '#050507';
    const cardBg = isLight ? '#F6F7F2' : '#0C0C12';
    const cardBorder = isLight ? 'rgba(26, 26, 23, 0.1)' : 'rgba(255, 255, 255, 0.1)';
    const textPrimary = isLight ? '#1A1A17' : '#F4F3EE';
    const textMuted = isLight ? '#585850' : '#9B9994';

    // 2. 拼装双击即可运行的零依赖独立 HTML（桌面字号 >= 16px）
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${def.index} ${def.label} — Dot-Matrix Thinking</title>
  <style>
    html, body {
      margin: 0;
      height: 100%;
      display: grid;
      place-items: center;
      background: ${pageBg};
      color: ${textPrimary};
      font-family: "SF Mono", "JetBrains Mono", ui-monospace, monospace;
    }
    .tile {
      width: 260px;
      background: ${cardBg};
      border: 1px solid ${cardBorder};
      border-radius: 26px;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    canvas {
      width: 212px;
      height: 212px;
      display: block;
    }
    .caption {
      width: 100%;
      display: flex;
      justify-content: space-between;
      font-size: 16px;
      color: ${textMuted};
    }
    .caption strong {
      color: ${pal.active};
    }
  </style>
</head>
<body>
  <div class="tile">
    <canvas id="matrix"></canvas>
    <div class="caption">
      <span><strong>${def.index}</strong> Thinking</span>
      <span>${gridSize}×${gridSize}</span>
    </div>
  </div>
  <script>
    const compute = ${computeFnSource};
    const N = ${gridSize};
    const PAL = ${JSON.stringify(pal)};
    const IS_DARK = ${!isLight};
    const canvas = document.getElementById('matrix');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 212;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    function roundedCell(x, y, s, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + s - r, y);
      ctx.quadraticCurveTo(x + s, y, x + s, y + r);
      ctx.lineTo(x + s, y + s - r);
      ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s);
      ctx.lineTo(x + r, y + s);
      ctx.quadraticCurveTo(x, y + s, x, y + s - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
    }

    let startTs = null;
    function loop(ts) {
      if (startTs === null) startTs = ts;
      const t = (ts - startTs) / 1000;
      ctx.clearRect(0, 0, size, size);
      const pad = size * 0.12;
      const board = size - pad * 2;
      const step = board / N;
      const baseDot = step * 0.54;
      const maxDot = step * 0.78;
      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          const level = Math.min(1, Math.max(0, compute(r, c, N, t) || 0));
          const shaped = Math.pow(level, 1.55);
          const cx = pad + (c + 0.5) * step;
          const cy = pad + (r + 0.5) * step;
          const cell = baseDot + (maxDot - baseDot) * shaped;
          ctx.fillStyle = PAL.off;
          ctx.globalAlpha = 1;
          roundedCell(cx - baseDot / 2, cy - baseDot / 2, baseDot, baseDot * 0.34);
          if (shaped > 0.22 && IS_DARK) {
            ctx.beginPath();
            ctx.fillStyle = PAL.glow;
            ctx.globalAlpha = shaped * 0.45;
            ctx.arc(cx, cy, cell * 0.96, 0, Math.PI * 2);
            ctx.fill();
          }
          if (shaped > 0.04) {
            ctx.fillStyle = PAL.active;
            ctx.globalAlpha = 0.12 + shaped * 0.88;
            roundedCell(cx - cell / 2, cy - cell / 2, cell, cell * 0.34);
          }
          if (shaped > 0.62) {
            const core = cell * 0.46;
            ctx.fillStyle = PAL.core;
            ctx.globalAlpha = ((shaped - 0.62) / 0.38) * (IS_DARK ? 0.92 : 0.48);
            roundedCell(cx - core / 2, cy - core / 2, core, core * 0.38);
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`;
  }

  globalScope.DotMatrixSnippetBuilder = Object.freeze({
    buildStandaloneHtml,
  });
}(window));
