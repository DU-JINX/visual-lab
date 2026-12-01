/**
 * 07 · Aura Clash UI 代码片段生成器、剪贴板复制与单文件独立 HTML 导出工具。
 */
(function initAuraClashSnippetBuilder(globalScope) {
  'use strict';

  const OFFICIAL_CDN_ORIGIN = 'https://aura-clash-ui.vercel.app';
  const OFFICIAL_REPO = 'finktheartist/aura-clash-ui';

  /**
   * 为指定控件生成可直接双击或在任意页面运行的独立单文件 HTML 示例代码。
   *
   * @param {object} item - 控件元数据对象
   * @param {{theme: string, motion: string, element: string}} state - 当前画廊全局状态
   * @returns {string} 完整的独立 HTML 文档字符串
   */
  function buildStandaloneHtml(item, state) {
    const theme = state && state.theme === 'dark' ? 'dark' : 'paper';
    const motion = state && state.motion === 'twos' ? 'twos' : 'smooth';
    const element = (state && state.element) || 'arcane';
    const bgHex = theme === 'dark' ? '#0b0d17' : '#f6f1e7';
    const inkHex = theme === 'dark' ? '#eef1ff' : '#17121f';
    const mutedHex = theme === 'dark' ? '#9aa3c4' : '#686074';
    const htmlAttrs = [
      `data-aura-theme="${theme}"`,
      `data-aura-motion="${motion}"`,
      `data-aura-element="${element}"`,
    ].join(' ');

    const demoTagHtml = item.exampleHtml.replace(`></${item.tag}>`, ` demo status></${item.tag}>`);

    return `<!DOCTYPE html>
<html lang="zh-CN" ${htmlAttrs}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aura Clash · ${item.index} ${item.name}（${item.nameZh}）</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      min-height: 100vh;
      background: ${bgHex};
      color: ${inkHex};
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
      font-size: 18px;
      display: grid;
      place-items: center;
      overflow-x: clip;
    }
    .demo-shell {
      width: min(760px, 92vw);
      padding: 64px 28px;
      text-align: center;
      overflow: visible;
    }
    .demo-title {
      margin: 0 0 8px;
      font-size: 26px;
      font-weight: 700;
    }
    .demo-desc {
      margin: 0 0 42px;
      font-size: 16px;
      color: ${mutedHex};
    }
  </style>
  <!-- 零依赖独立 ES Module（源自 MIT 开源项目 Aura Clash UI） -->
  <script type="module" src="${OFFICIAL_CDN_ORIGIN}/${item.id}/${item.id}.js"></script>
</head>
<body>
  <main class="demo-shell">
    <h1 class="demo-title">${item.index} · ${item.name}（${item.nameZh}）</h1>
    <p class="demo-desc">${item.hintZh}</p>
    ${demoTagHtml}
  </main>
</body>
</html>`;
  }

  /**
   * 生成直接嵌入业务页面的组件标签与事件监听代码。
   *
   * @param {object} item - 控件元数据对象
   * @param {{theme: string, motion: string, element: string}} state - 当前画廊全局状态
   * @returns {string} HTML + JS 集成片段
   */
  function buildEmbedSnippet(item, state) {
    const theme = state && state.theme === 'dark' ? 'dark' : 'paper';
    const element = (state && state.element) || 'arcane';
    const primaryEvent = item.events && item.events[0] ? item.events[0].name : 'change';
    const exampleWithId = item.exampleHtml.replace(`<${item.tag}`, `<${item.tag} id="my-${item.id}"`);

    return `<!-- 1. 引入单个控件模块（或引入本地 ./js/aura-clash-runtime.js 使用全部 12 款） -->
<script type="module" src="${OFFICIAL_CDN_ORIGIN}/${item.id}/${item.id}.js"></script>

<!-- 2. 放置自定义元素（父容器严禁设置 overflow: hidden 以免裁切火焰/闪电特效） -->
${exampleWithId}

<!-- 3. 监听交互事件与联动全局风格 -->
<script>
  const control = document.getElementById('my-${item.id}');
  control.addEventListener('${primaryEvent}', (event) => {
    console.log('[AuraClash:${item.id}]', event.detail);
  });

  // 全局配置：主题 / 元素色 / 动漫一拍二帧率 / 静音
  window.addEventListener('load', () => {
    if (!window.AuraClash) return;
    window.AuraClash.setTheme('${theme}');
    window.AuraClash.setElement('${element}');
  });
</script>`;
  }

  /**
   * 生成在 Visual Lab 或本地离线项目中零构建复用的经典脚本调用示例。
   *
   * @param {object} item - 控件元数据对象
   * @param {{theme: string, motion: string, element: string}} state - 当前画廊全局状态
   * @returns {string} 本地离线接入片段
   */
  function buildLocalSnippet(item, state) {
    const theme = state && state.theme === 'dark' ? 'dark' : 'paper';
    const motion = state && state.motion === 'twos' ? 'twos' : 'smooth';
    const element = (state && state.element) || 'arcane';

    return `<!-- 离线经典脚本接入（支持直接双击 file:// 与静态站点部署，无需打包器） -->
<script src="./07-aura-clash-ui/js/aura-clash-runtime.js"></script>

${item.exampleHtml}

<script>
  // 可选：同步元素配色、主题、一拍二动画与背景玻璃折射场
  AuraClash.setTheme('${theme}');      // 'paper' | 'dark'
  AuraClash.setElement('${element}');  // 'arcane' | 'thunder' | 'solar'
  AuraClash.setMotion('${motion}');    // 'smooth' (60fps) | 'twos' (12fps)
  AuraClash.sounds('./07-aura-clash-ui/sounds/'); // HTTP 环境下启用采样音效包
</script>`;
  }

  /**
   * 生成 shadcn CLI 安装命令与单文件模块地址。
   *
   * @param {object} item - 控件元数据对象
   * @returns {string} CLI 与开源仓安装命令
   */
  function buildCliSnippet(item) {
    return `# 使用 shadcn CLI 一键安装单个控件到 public/aura-clash-ui/
npx shadcn add ${OFFICIAL_REPO}/${item.id}

# 可选：同时安装全套 12 款控件或采样音效包
npx shadcn add ${OFFICIAL_REPO}/all
npx shadcn add ${OFFICIAL_REPO}/sounds

# 官方开源仓库（MIT License）
# https://github.com/${OFFICIAL_REPO}`;
  }

  /**
   * 按指定代码标签类型返回对应代码文本。
   *
   * @param {string} tabId - 标签标识：'embed' | 'standalone' | 'local' | 'cli'
   * @param {object} item - 控件元数据对象
   * @param {{theme: string, motion: string, element: string}} state - 当前画廊全局状态
   * @returns {string} 生成后的代码文本
   */
  function buildCodeByTab(tabId, item, state) {
    if (!item) return '';
    if (tabId === 'standalone') return buildStandaloneHtml(item, state);
    if (tabId === 'local') return buildLocalSnippet(item, state);
    if (tabId === 'cli') return buildCliSnippet(item);
    return buildEmbedSnippet(item, state);
  }

  /**
   * 将文本可靠复制到系统剪贴板，兼容 HTTPS 与本地 file:// 场景。
   *
   * @param {string} text - 待复制的文本内容
   * @returns {Promise<boolean>} 复制是否成功
   */
  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // 回退至 textarea 选区复制
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  /**
   * 将独立 HTML 字符串触发浏览器文件下载。
   *
   * @param {string} filename - 下载文件名（如 aura-clash-01-button.html）
   * @param {string} htmlContent - 完整 HTML 内容
   * @returns {void}
   */
  function downloadHtmlFile(filename, htmlContent) {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  globalScope.AuraClashSnippetBuilder = Object.freeze({
    buildStandaloneHtml,
    buildEmbedSnippet,
    buildLocalSnippet,
    buildCliSnippet,
    buildCodeByTab,
    copyText,
    downloadHtmlFile,
  });
}(window));
