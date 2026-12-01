/**
 * 02 Endless Loading — 单模块零依赖 HTML 导出生成器。
 * 一键将 54 款动效中的任意一款连同当前所选主题（纯黑暗色 / 暖石浅色）打包为独立可运行的单文件 HTML。
 */
(function initEndlessSnippetBuilder(globalScope) {
  'use strict';

  /**
   * 为指定的 Endless Loader 定义构建独立可运行的单文件 HTML 字符串。
   *
   * @param {object} def - EndlessRegistry 中的 Loader 定义对象
   * @param {'dark'|'light'} [theme='dark'] - 导出时锁定的视觉主题
   * @returns {string} 完整的独立 HTML 源码
   */
  function buildStandaloneHtml(def, theme = 'dark') {
    // 1. 提取当前模块的 create 工厂函数源码与内联 EndlessUtils 运行时代码
    const isLight = theme === 'light';
    const createFnSource = def.create.toString();
    const utilsRuntimeSource = extractEndlessUtilsRuntimeSource(isLight ? 'light' : 'dark');

    const pageBg = isLight ? '#E7E6E0' : '#050507';
    const cardBg = isLight ? '#F6F7F2' : '#0B0B10';
    const cardBorder = isLight ? 'rgba(26, 26, 23, 0.08)' : 'rgba(255, 255, 255, 0.09)';
    const labelColor = isLight ? '#585850' : '#A59D96';
    const indexColor = isLight ? '#FF6214' : '#FF8A5B';

    // 2. 拼装符合桌面字号规范（>= 16px）且双击即可运行的 HTML 文档
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${def.index} ${def.label} — Endless Loading</title>
  <style>
    html, body {
      margin: 0;
      height: 100%;
      display: grid;
      place-items: center;
      background: ${pageBg};
      font-family: "SF Mono", "JetBrains Mono", ui-monospace, monospace;
    }
    .card {
      width: 260px;
      height: 260px;
      background: ${cardBg};
      border: 1px solid ${cardBorder};
      border-radius: 26px;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .stage {
      flex: 1;
      display: grid;
      place-items: center;
    }
    .loader-svg {
      width: 176px;
      height: 176px;
      overflow: visible;
    }
    .label {
      font-size: 16px;
      letter-spacing: 0.04em;
      color: ${labelColor};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .label span {
      color: ${indexColor};
      font-weight: 600;
      margin-right: 8px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div id="loader-stage" class="stage"></div>
    <div class="label"><span>${def.index}</span>${def.label}</div>
  </div>
  <script>
${utilsRuntimeSource}
    const createLoader = ${createFnSource};
    const instance = createLoader(document.getElementById('loader-stage'));
    let startTime = null;
    function loop(ts) {
      if (startTime === null) startTime = ts;
      instance.render((ts - startTime) / 1000);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`;
  }

  /**
   * 序列化最小化完整的 EndlessUtils 运行时源码，供独立导出文件内联调用。
   *
   * @param {'dark'|'light'} defaultTheme - 默认激活的主题名
   * @returns {string} 可直接嵌入 <script> 的初始化代码
   */
  function extractEndlessUtilsRuntimeSource(defaultTheme) {
    const U = globalScope.EndlessUtils;
    const fnNames = [
      'getTheme',
      'setTheme',
      'getPalette',
      'nextUid',
      'createEl',
      'setAttrs',
      'createRootSvg',
      'clamp',
      'lerp',
      'mod',
      'smoothstep',
      'easeInOutSine',
      'easeInOutCubic',
      'easeOutCubic',
      'easeInCubic',
      'lerpColor',
      'describeArc',
      'pointsToPath',
      'project3D',
      'sampleMorphPolygon',
      'createGlowDot',
      'renderGlowDot',
      'createComet',
      'renderComet',
    ];
    const fnDefs = fnNames.map((name) => `      ${U[name].toString()}`).join('\n');
    return `    (function (g) {
      const SVG_NS = '${U.SVG_NS}';
      const GEOM = ${JSON.stringify(U.GEOM)};
      const THEMES = ${JSON.stringify(U.THEMES)};
      let activeThemeName = '${defaultTheme}';
      let uniqueIdCounter = 0;
${fnDefs}
      g.EndlessUtils = {
        SVG_NS, GEOM, THEMES,
        ${fnNames.join(', ')}
      };
    }(window));`;
  }

  globalScope.EndlessSnippetBuilder = Object.freeze({
    buildStandaloneHtml,
  });
}(window));
