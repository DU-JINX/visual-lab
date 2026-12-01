/**
 * 02 Minimal Loading — 单模块零依赖 HTML 导出生成器。
 * 用于在聚焦弹窗中一键复制任意单个 Loader 的独立完整 HTML 源码，粘贴保存即可独立运行。
 */
(function initMinimalSnippetBuilder(globalScope) {
  'use strict';

  /**
   * 为指定 Loader 定义生成可直接保存为 .html 运行的独立代码片段。
   *
   * @param {object} def - MinimalLoaderRegistry 中的 Loader 定义对象
   * @returns {string} 零依赖独立 HTML 字符串
   */
  function buildStandaloneHtml(def) {
    // 1. 提取当前 Loader 的 create 工厂源码与内联数学工具集
    const createFnSource = def.create.toString();
    const utilsInitSource = extractUtilsRuntimeSource();

    // 2. 拼装原版纯黑白灰极简纸感 HTML 文档
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${def.index} ${def.label} — Minimal Loading</title>
  <style>
    html, body {
      margin: 0;
      height: 100%;
      display: grid;
      place-items: center;
      background: #EBEBE9;
      font-family: "SF Mono", "JetBrains Mono", ui-monospace, monospace;
    }
    .tile {
      width: 260px;
      height: 260px;
      background: #F6F6F3;
      border-radius: 24px;
      padding: 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 2px 12px rgba(20, 20, 17, 0.05);
    }
    .stage {
      flex: 1;
      width: 100%;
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
      letter-spacing: 0.22em;
      padding-left: 0.22em;
      color: #6E6E68;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <div class="tile">
    <div id="loader-stage" class="stage"></div>
    <div class="label">${def.label}</div>
  </div>
  <script>
${utilsInitSource}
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
   * 序列化最小化的 MinimalSvgUtils 运行时源码供独立 HTML 内联使用。
   *
   * @returns {string} 可直接嵌入 <script> 的工具库初始化代码
   */
  function extractUtilsRuntimeSource() {
    const U = globalScope.MinimalSvgUtils;
    const fnNames = [
      'nextUid',
      'createEl',
      'setAttrs',
      'createRootSvg',
      'clamp',
      'lerp',
      'mod',
      'smoothstep',
      'easeInOutCubic',
      'easeInOutQuint',
      'easeOutCubic',
      'easeInOutSine',
      'easeOutBack',
      'describeArc',
      'pointsToPath',
      'closedSplinePath',
      'lerpColor',
    ];
    const fnDefs = fnNames.map((name) => `      ${U[name].toString()}`).join('\n');
    return `    (function (g) {
      const SVG_NS = '${U.SVG_NS}';
      const TOKENS = ${JSON.stringify(U.TOKENS)};
      let uniqueIdCounter = 0;
${fnDefs}
      g.MinimalSvgUtils = {
        SVG_NS, TOKENS,
        ${fnNames.join(', ')}
      };
    }(window));`;
  }

  globalScope.MinimalSnippetBuilder = Object.freeze({
    buildStandaloneHtml,
  });
}(window));
