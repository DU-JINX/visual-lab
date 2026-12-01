/**
 * 单 Loader 独立代码片段生成器。
 * 用于在聚焦弹窗中一键导出任意单个 Loader 的零依赖完整 HTML/SVG 文件，复制到任意页面即可直接运行。
 */
(function initSnippetBuilder(globalScope) {
  'use strict';

  /**
   * 为指定 Loader 定义生成可直接保存为 .html 运行的独立代码片段。
   *
   * @param {object} def - LoaderRegistry 中的 Loader 定义对象
   * @returns {string} 零依赖独立 HTML 字符串
   */
  function buildStandaloneHtml(def) {
    // 1. 提取当前 Loader 的 create 工厂源码与基础工具函数源码
    const createFnSource = def.create.toString();
    const utilsInitSource = extractUtilsRuntimeSource();

    // 2. 拼装标准零依赖 HTML 文档，保持原版暖石底色与卡片比例
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${def.index} ${def.label} — Minimalist Loader</title>
  <style>
    html, body {
      margin: 0;
      height: 100%;
      display: grid;
      place-items: center;
      background: #E7E6E0;
      font-family: "SF Mono", "JetBrains Mono", ui-monospace, monospace;
    }
    .card {
      width: 240px;
      height: 240px;
      background: #F6F7F2;
      border-radius: 24px;
      padding: 18px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 2px 10px rgba(26, 26, 23, 0.05);
    }
    .stage {
      flex: 1;
      display: grid;
      place-items: center;
    }
    .loader-svg {
      width: 164px;
      height: 164px;
      overflow: visible;
    }
    .label {
      font-size: 16px;
      letter-spacing: 0.04em;
      color: #7C7C74;
    }
    .label span {
      color: #A8A8A0;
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
   * 序列化最小化的 SvgUtils 运行时代码，供导出片段内联使用。
   *
   * @returns {string} 可直接嵌入 <script> 的 SvgUtils 初始化代码
   */
  function extractUtilsRuntimeSource() {
    const U = globalScope.SvgUtils;
    const fnNames = [
      'nextUid',
      'createEl',
      'setAttrs',
      'createRootSvg',
      'createAccentDot',
      'clamp',
      'lerp',
      'mod',
      'smoothstep',
      'easeInOutCubic',
      'easeOutQuad',
      'easeInQuad',
      'easeOutCubic',
      'easeInCubic',
      'easeOutBack',
      'easeInOutSine',
      'describeArc',
      'pointsToPath',
      'lerpColor',
    ];
    const fnDefs = fnNames.map((name) => `      ${U[name].toString()}`).join('\n');
    return `    (function (g) {
      const SVG_NS = '${U.SVG_NS}';
      const TOKENS = ${JSON.stringify(U.TOKENS)};
      let uniqueIdCounter = 0;
${fnDefs}
      g.SvgUtils = {
        SVG_NS, TOKENS,
        ${fnNames.join(', ')}
      };
    }(window));`;
  }

  globalScope.SnippetBuilder = Object.freeze({
    buildStandaloneHtml,
  });
}(window));
