/**
 * 04 Thinking Orbs — 单模块零依赖独立 HTML 导出生成器。
 * 将任意一款 AI 思考球连同当前主题（暗黑/浅色）、形态（点阵/等高线）与配色（单色/流光）打包为双击即运行的单文件 HTML。
 */
(function initOrbSnippetBuilder(globalScope) {
  'use strict';

  /**
   * 生成指定思考球模块的零依赖单文件 HTML 源码。
   *
   * @param {object} def - ThinkingOrbsRegistry 中的模块定义
   * @param {{ theme: 'dark'|'light', variant: 'dots'|'contour', colorMode: 'mono'|'accent' }} config - 当前视觉配置
   * @returns {string} 可直接保存运行的完整 HTML 字符串
   */
  function buildStandaloneHtml(def, config) {
    // 1. 解析导出时的主题、形态与色板参数
    const isLight = config.theme === 'light';
    const variant = config.variant === 'contour' ? 'contour' : 'dots';
    const colorMode = config.colorMode === 'accent' ? 'accent' : 'mono';
    const drawFnSource = def.draw.toString();
    const utilsRuntimeSource = extractOrbUtilsRuntimeSource(config.theme, variant, colorMode);

    const pageBg = isLight ? '#E7E6E0' : '#050507';
    const cardBg = isLight ? '#F6F7F2' : '#0E0E14';
    const cardBorder = isLight ? 'rgba(26, 26, 23, 0.09)' : 'rgba(245, 239, 234, 0.1)';
    const textPrimary = isLight ? '#1A1A17' : '#F4F3EE';
    const textSecondary = isLight ? '#585850' : '#A6A49E';
    const accentColor = isLight ? '#FF6214' : '#67E8F9';

    // 2. 拼装符合桌面字号规范（>= 16px）且支持悬停交互的独立 HTML
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${def.index} ${def.label} — AI Thinking Orb</title>
  <style>
    html, body {
      margin: 0;
      height: 100%;
      display: grid;
      place-items: center;
      background: ${pageBg};
      color: ${textPrimary};
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
    }
    .card {
      width: 280px;
      background: ${cardBg};
      border: 1px solid ${cardBorder};
      border-radius: 26px;
      padding: 22px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .stage {
      width: 236px;
      height: 204px;
      display: grid;
      place-items: center;
    }
    .orb-canvas {
      width: 204px;
      height: 204px;
      display: block;
      cursor: pointer;
    }
    .meta {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      font-family: "SF Mono", "JetBrains Mono", ui-monospace, monospace;
      font-size: 16px;
      color: ${textSecondary};
    }
    .meta strong {
      color: ${accentColor};
      margin-right: 8px;
    }
    .inline-demo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid ${cardBorder};
      font-size: 16px;
      color: ${textSecondary};
    }
    .inline-orb {
      width: 24px;
      height: 24px;
      flex: 0 0 24px;
    }
    .inline-orb .orb-canvas {
      width: 24px;
      height: 24px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div id="orb-stage" class="stage"></div>
    <div class="meta">
      <span><strong>${def.index}</strong>${def.label}</span>
      <span>${variant}</span>
    </div>
    <div class="inline-demo">
      <div id="inline-stage" class="inline-orb"></div>
      <span>${def.promptDemo}</span>
    </div>
  </div>
  <script>
${utilsRuntimeSource}
    const drawOrb = ${drawFnSource};
    const bigOrb = window.OrbUtils.createOrbCanvas(document.getElementById('orb-stage'), drawOrb, { sizePreset: 'standard' });
    const miniOrb = window.OrbUtils.createOrbCanvas(document.getElementById('inline-stage'), drawOrb, { sizePreset: 'compact', interactive: false });
    let startTs = null;
    function frame(ts) {
      if (startTs === null) startTs = ts;
      const elapsed = (ts - startTs) / 1000;
      bigOrb.render(elapsed);
      miniOrb.render(elapsed);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  </script>
</body>
</html>`;
  }

  /**
   * 序列化最小完整版 OrbUtils 运行时代码，供独立导出的 HTML 内联执行。
   *
   * @param {'dark'|'light'} theme - 默认主题
   * @param {'dots'|'contour'} variant - 默认形态
   * @param {'mono'|'accent'} colorMode - 默认配色
   * @returns {string} 可内联执行的 JS 代码段
   */
  function extractOrbUtilsRuntimeSource(theme, variant, colorMode) {
    const U = globalScope.OrbUtils;
    const fnNames = [
      'getConfig',
      'setTheme',
      'setVariant',
      'setColorMode',
      'getPalette',
      'clamp',
      'lerp',
      'easeInOutSine',
      'easeOutCubic',
      'rotate3D',
      'createFibonacciSphere',
      'sampleRegularShape',
      'applyPointerRepel',
      'createOrbCanvas',
      'drawSortedDots',
    ];
    const fnDefs = fnNames.map((name) => `      ${U[name].toString()}`).join('\n');
    return `    (function (g) {
      const THEMES = ${JSON.stringify(U.THEMES)};
      const visualConfig = ${JSON.stringify({ theme, variant, colorMode })};
${fnDefs}
      g.OrbUtils = {
        THEMES,
        ${fnNames.join(', ')}
      };
    }(window));`;
  }

  globalScope.OrbSnippetBuilder = Object.freeze({
    buildStandaloneHtml,
  });
}(window));
