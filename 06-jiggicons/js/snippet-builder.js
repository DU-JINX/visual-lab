/**
 * 06 Jiggicons 80 — 源码片段生成与 SVG 导出工具。
 * 负责生成当前风格的纯 SVG 代码、官方 <jigg-icon> 零构建 CDN 代码与 npm/CLI 接入代码，
 * 并支持直接下载独立的 .svg 矢量文件。
 */
(function initJiggiconsSnippetBuilder(globalScope) {
  'use strict';

  /**
   * 为指定图标构建可直接复制的独立 SVG 代码。
   *
   * @param {object} icon - Jiggicons 图标数据对象
   * @param {object} options - 导出选项
   * @param {string} options.variant - 风格变体
   * @param {number} options.size - 图标像素尺寸
   * @param {string} options.color - 当前展示颜色
   * @param {boolean} options.bakeColor - 是否将颜色写入 SVG style 属性（false 则保留 currentColor）
   * @returns {string} 完整 SVG 文本
   */
  function buildSvgSnippet(icon, { variant, size, color, bakeColor }) {
    const runtime = globalScope.JiggiconsRuntime;
    return runtime.toSvg(icon, {
      variant,
      size,
      color: bakeColor ? color : undefined,
      title: icon.name,
    });
  }

  /**
   * 为指定图标构建官方零构建 Web Component 调用代码（通过 jsDelivr CDN）。
   *
   * @param {object} icon - Jiggicons 图标数据对象
   * @param {object} options - 导出选项
   * @param {string} options.variant - 当前选中风格
   * @param {number} options.size - 图标尺寸
   * @param {string} options.color - 当前颜色
   * @param {boolean} options.bakeColor - 是否附带内联颜色样式
   * @returns {string} HTML 调用代码
   */
  function buildHtmlCdnSnippet(icon, { variant, size, color, bakeColor }) {
    // 1. jiggicons@0.1.2 官方 CDN 内置 4 种标准变体；若选 tonal 则注明并给出最接近的 duotone 写法
    const isTonal = variant === 'tonal';
    const cdnVariant = isTonal ? 'duotone' : variant;
    const styleAttr = bakeColor ? ` style="color: ${color}"` : '';
    const note = isTonal
      ? '<!-- 提示：jiggicons@0.1.2 npm CDN 内置 outline/solid/duotone/glass；如需 Tonal 双调请切换「纯 SVG」标签直接复制 -->\n'
      : '';
    return `${note}<script type="module" src="https://cdn.jsdelivr.net/npm/jiggicons@0.1.2/auto.js"></script>\n<jigg-icon name="${icon.id}" variant="${cdnVariant}" size="${size}"${styleAttr} sound></jigg-icon>`;
  }

  /**
   * 为指定图标构建官方 npm / CLI / React 接入代码。
   *
   * @param {object} icon - Jiggicons 图标数据对象
   * @param {object} options - 导出选项
   * @param {string} options.variant - 当前选中风格
   * @param {number} options.size - 图标尺寸
   * @returns {string} JS / CLI 接入示例
   */
  function buildNpmSnippet(icon, { variant, size }) {
    const npmVariant = variant === 'tonal' ? 'duotone' : variant;
    return [
      `# 1. 官方 CLI 拷贝到本地源码（80 个免费图标无需 Key）`,
      `npx jiggicons add ${icon.id}`,
      ``,
      `# 2. 或直接安装运行时包（含 80 个免费图标 + 物理弹簧 + 空间音效）`,
      `npm install jiggicons`,
      ``,
      `import { toSvg, play } from 'jiggicons';`,
      `import icon from 'jiggicons/icons/${icon.id}';`,
      ``,
      `el.innerHTML = toSvg(icon, { variant: '${npmVariant}', size: ${size} });`,
      `el.addEventListener('pointerenter', () => play(el, icon, { variant: '${npmVariant}', sound: true }));`,
    ].join('\n');
  }

  /**
   * 触发浏览器下载当前图标与风格的独立 .svg 文件。
   *
   * @param {object} icon - Jiggicons 图标数据对象
   * @param {object} options - 导出选项
   * @param {string} options.variant - 变体名称
   * @param {number} options.size - 图标尺寸
   * @param {string} options.color - 当前颜色
   * @param {boolean} options.bakeColor - 是否内嵌当前色值
   * @returns {string} 实际下载的文件名
   */
  function downloadSvgFile(icon, options) {
    const svgText = buildSvgSnippet(icon, options);
    const filename = `jiggicons-${icon.id}-${options.variant}.svg`;
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    return filename;
  }

  /**
   * 复制文本至系统剪贴板，自动兼容 file:// 协议下的降级复制方案。
   *
   * @param {string} text - 待复制内容
   * @returns {Promise<void>} 复制完成 Promise
   */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_err) {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
  }

  globalScope.JiggiconsSnippetBuilder = Object.freeze({
    buildSvgSnippet,
    buildHtmlCdnSnippet,
    buildNpmSnippet,
    downloadSvgFile,
    copyText,
  });
}(window));
