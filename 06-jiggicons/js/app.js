/**
 * 06 Jiggicons 80 — 主页面互动控制器。
 * 负责：
 * 1. 渲染 80 个官方免费 Jiggicons 图标矩阵（支持 Tonal / Duotone / Outline / Solid / Glass 五种风格）；
 * 2. 提供「原片柔彩 Pastel / 官方黑灰 Mono / 自定义单色」三种配色模式与 17 个官方分类 + 中英文实时检索；
 * 3. 驱动悬停/点击物理弹簧动效、Web Audio 空间立体声音效以及全员波浪演示动画；
 * 4. 驱动居中详情弹窗（放大试听试玩、独立换肤换风格、下载 SVG、复制 SVG 与官方接入代码）。
 */
(function initJiggiconsApp(globalScope) {
  'use strict';

  const { JiggiconsRuntime, JiggiconsFreeData, JiggiconsSnippetBuilder } = globalScope;

  /** 官方分类英文到中文的友好对照 */
  const CATEGORY_ZH = {
    'All': '全部',
    'Home & objects': '居家与物品',
    'Communication': '沟通与消息',
    'Interface': '界面控件',
    'Nature': '自然生态',
    'Travel': '出行与旅行',
    'Sports & games': '运动与趣味',
    'Art & design': '设计与创作',
    'Files & office': '文件与办公',
    'People & health': '人物与健康',
    'Commerce': '商业与消费',
    'Media': '影音媒体',
    'Arrows & navigation': '箭头与传输',
    'Technology': '科技与设备',
    'Food & drink': '美食与饮品',
    'Time & status': '时间与状态',
    'Data & charts': '数据与计算',
    'Security': '安全与隐私',
  };

  /** 官方物理拟音材质标签中文译名 */
  const MATERIAL_ZH = {
    brass: '黄铜铃声',
    glass: '玻璃清响',
    coin: '金属硬币',
    water: '水滴荡漾',
    spring: '弹簧回弹',
    bubble: '气泡轻啵',
    air: '气流呼啸',
    metal: '金属清击',
    leaf: '树叶轻拂',
    blip: '电子微音',
    paper: '纸张翻动',
    shutter: '快门清脆',
    plastic: '轻质按键',
    cardboard: '纸盒叩击',
    cloth: '布料轻振',
    wood: '木质轻敲',
    rubber: '橡胶弹跳',
    stone: '石质沉响',
    tick: '机械滴答',
    heartbeat: '心跳律动',
  };

  /**
   * 根据当前配色模式解析图标最终显示颜色。
   *
   * @param {object} icon - 图标数据对象
   * @param {'pastel'|'mono'|'custom'} colorMode - 配色模式
   * @param {string} customColor - 自定义单色 HEX
   * @returns {string} 生效的 CSS 色值
   */
  function resolveIconColor(icon, colorMode, customColor) {
    if (colorMode === 'mono') return '#1A1A17';
    if (colorMode === 'custom') return customColor;
    return icon.pastelColor;
  }

  /**
   * 提取图标内置空间音效涉及的拟音材质中文描述。
   *
   * @param {object} icon - 图标数据对象
   * @returns {string} 材质组合文本
   */
  function formatSoundMaterials(icon) {
    const strikes = icon?.motion?.sound || [];
    if (!strikes.length) return '静音微动效';
    const seen = [];
    for (const strike of strikes) {
      const label = MATERIAL_ZH[strike.m] || strike.m;
      if (!seen.includes(label)) {
        seen.push(label);
      }
    }
    return seen.join(' · ');
  }

  /**
   * 统计所有 80 个图标的分类分布，并按官方顺序与数量生成胶囊配置。
   *
   * @param {Array<object>} allIcons - 全部 80 个图标数据
   * @returns {Array<{key: string, labelZh: string, count: number}>} 分类列表
   */
  function buildCategories(allIcons) {
    const counter = new Map();
    for (const icon of allIcons) {
      counter.set(icon.category, (counter.get(icon.category) || 0) + 1);
    }
    const sorted = Array.from(counter.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([key, count]) => ({
        key,
        labelZh: CATEGORY_ZH[key] || key,
        count,
      }));
    return [{ key: 'All', labelZh: '全部', count: allIcons.length }, ...sorted];
  }

  /**
   * 判断单个图标是否命中当前搜索关键字与分类筛选条件。
   *
   * @param {object} icon - 图标数据对象
   * @param {string} category - 当前选中分类（'All' 表示全部）
   * @param {string} query - 已规范化的小写查询词
   * @returns {boolean} 是否命中
   */
  function matchesFilter(icon, category, query) {
    if (category !== 'All' && icon.category !== category) {
      return false;
    }
    if (!query) {
      return true;
    }
    const haystack = `${icon.index} ${icon.id} ${icon.name} ${icon.nameZh} ${icon.keywordsZh} ${icon.category}`.toLowerCase();
    return haystack.includes(query);
  }

  /**
   * 应用初始化主流程。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 校验运行时与 80 个免费图标数据包是否加载完整
    if (!JiggiconsRuntime || !Array.isArray(JiggiconsFreeData) || JiggiconsFreeData.length === 0) {
      throw new Error('未检测到 Jiggicons 运行时或 80 图标数据包，请检查脚本加载顺序。');
    }

    const allIcons = JiggiconsFreeData;
    const categories = buildCategories(allIcons);

    // 2. 获取页面核心交互 DOM 节点
    const searchInput = document.getElementById('search-input');
    const searchClearBtn = document.getElementById('btn-search-clear');
    const styleButtons = Array.from(document.querySelectorAll('[data-variant]'));
    const colorModeButtons = Array.from(document.querySelectorAll('[data-color-mode]'));
    const swatchButtons = Array.from(document.querySelectorAll('[data-swatch]'));
    const customColorInput = document.getElementById('custom-color-input');
    const customPaletteBar = document.getElementById('custom-palette-bar');
    const sizeButtons = Array.from(document.querySelectorAll('[data-size]'));
    const categoryBar = document.getElementById('category-bar');
    const visibleCountEl = document.getElementById('visible-count');
    const totalCountEl = document.getElementById('total-count');
    const gridEl = document.getElementById('icons-grid');
    const emptyEl = document.getElementById('empty-state');
    const resetFilterBtn = document.getElementById('btn-reset-filter');
    const soundToggleBtn = document.getElementById('btn-sound-toggle');
    const soundToggleText = document.getElementById('sound-toggle-text');
    const waveDemoBtn = document.getElementById('btn-wave-demo');

    // 居中详情弹窗节点
    const modalBackdrop = document.getElementById('focus-modal');
    const modalIndex = document.getElementById('modal-index');
    const modalTitle = document.getElementById('modal-title');
    const modalTitleZh = document.getElementById('modal-title-zh');
    const modalCategory = document.getElementById('modal-category');
    const modalStageBtn = document.getElementById('modal-stage-btn');
    const modalStageIcon = document.getElementById('modal-stage-icon');
    const modalDuration = document.getElementById('modal-duration');
    const modalSoundMat = document.getElementById('modal-sound-material');
    const modalVariantBtns = Array.from(document.querySelectorAll('[data-modal-variant]'));
    const modalSizeBtns = Array.from(document.querySelectorAll('[data-modal-size]'));
    const modalBakeColorCheckbox = document.getElementById('modal-bake-color');
    const codeTabBtns = Array.from(document.querySelectorAll('[data-code-tab]'));
    const codePreviewEl = document.getElementById('modal-code-preview');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalPrevBtn = document.getElementById('modal-prev');
    const modalNextBtn = document.getElementById('modal-next');
    const modalReplayBtn = document.getElementById('modal-replay');
    const modalDownloadBtn = document.getElementById('modal-download-svg');
    const modalCopyBtn = document.getElementById('modal-copy-code');
    const copyToast = document.getElementById('copy-toast');

    // 3. 初始化页面与弹窗统一状态
    const state = {
      variant: 'tonal',
      colorMode: 'pastel',
      customColor: '#FF6214',
      gridSize: 44,
      category: 'All',
      query: '',
      soundEnabled: true,
      filteredIcons: allIcons.slice(),
      waveTimers: [],
      isWaving: false,
      modalFilteredIdx: -1,
      modalVariant: 'tonal',
      modalExportSize: 32,
      modalBakeColor: true,
      modalCodeTab: 'svg',
      toastTimer: null,
    };

    totalCountEl.textContent = String(allIcons.length);

    /**
     * 显示居中弹窗内的轻提示文案。
     *
     * @param {string} message - 提示内容
     * @returns {void}
     */
    function showToast(message) {
      copyToast.textContent = message;
      copyToast.classList.add('is-visible');
      if (state.toastTimer) {
        window.clearTimeout(state.toastTimer);
      }
      state.toastTimer = window.setTimeout(() => {
        copyToast.classList.remove('is-visible');
      }, 2200);
    }

    /**
     * 取消正在进行的全员波浪演示定时器并清理高亮态。
     *
     * @returns {void}
     */
    function stopWaveDemo() {
      for (const timerId of state.waveTimers) {
        window.clearTimeout(timerId);
      }
      state.waveTimers = [];
      state.isWaving = false;
      waveDemoBtn.classList.remove('is-active-pill');
      waveDemoBtn.textContent = '波浪演示';
      for (const tile of gridEl.querySelectorAll('.icon-tile.is-wave-active')) {
        tile.classList.remove('is-wave-active');
      }
    }

    /**
     * 渲染顶部 17 个官方分类筛选胶囊。
     *
     * @returns {void}
     */
    function renderCategoryBar() {
      categoryBar.innerHTML = '';
      for (const cat of categories) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = cat.key === state.category ? 'cat-chip is-active' : 'cat-chip';
        btn.dataset.category = cat.key;
        btn.setAttribute('aria-pressed', String(cat.key === state.category));
        btn.innerHTML = `<span>${cat.labelZh}</span><span class="cat-count">${cat.count}</span>`;
        btn.addEventListener('click', () => {
          state.category = cat.key;
          renderCategoryBar();
          renderGrid();
        });
        categoryBar.appendChild(btn);
      }
    }

    /**
     * 渲染符合当前筛选条件的图标矩阵，并绑定悬停物理动效与点击详情弹窗。
     *
     * @returns {void}
     */
    function renderGrid() {
      stopWaveDemo();
      const normalizedQuery = state.query.trim().toLowerCase();
      state.filteredIcons = allIcons.filter((icon) => matchesFilter(icon, state.category, normalizedQuery));

      visibleCountEl.textContent = String(state.filteredIcons.length);
      searchClearBtn.classList.toggle('is-hidden', normalizedQuery.length === 0);

      if (state.filteredIcons.length === 0) {
        gridEl.innerHTML = '';
        gridEl.classList.add('is-hidden');
        emptyEl.classList.remove('is-hidden');
        return;
      }

      emptyEl.classList.add('is-hidden');
      gridEl.classList.remove('is-hidden');
      gridEl.style.setProperty('--grid-icon-size', `${state.gridSize}px`);

      const frag = document.createDocumentFragment();
      for (let i = 0; i < state.filteredIcons.length; i += 1) {
        const icon = state.filteredIcons[i];
        const color = resolveIconColor(icon, state.colorMode, state.customColor);

        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'icon-tile';
        tile.dataset.iconId = icon.id;
        tile.setAttribute('aria-label', `检视并下载 ${icon.index} ${icon.name}（${icon.nameZh}）`);

        const idxEl = document.createElement('span');
        idxEl.className = 'icon-tile-index';
        idxEl.textContent = icon.index;

        const stageBox = document.createElement('div');
        stageBox.className = 'icon-stage-box';
        stageBox.style.color = color;
        stageBox.innerHTML = JiggiconsRuntime.toSvg(icon, {
          variant: state.variant,
          size: state.gridSize,
          uid: `g${i}`,
        });

        const namesWrap = document.createElement('div');
        namesWrap.className = 'icon-tile-names';

        const enLabel = document.createElement('span');
        enLabel.className = 'icon-tile-label';
        enLabel.textContent = icon.name;

        const zhLabel = document.createElement('span');
        zhLabel.className = 'icon-tile-zh';
        zhLabel.textContent = icon.nameZh;

        namesWrap.appendChild(enLabel);
        namesWrap.appendChild(zhLabel);
        tile.appendChild(idxEl);
        tile.appendChild(stageBox);
        tile.appendChild(namesWrap);

        // 悬停即时触发弹簧物理动效 + 空间音效
        tile.addEventListener('pointerenter', () => {
          JiggiconsRuntime.play(stageBox, icon, {
            variant: state.variant,
            sound: state.soundEnabled,
            volume: 0.72,
          });
        });

        // 点击卡片触发动效并打开居中详情弹窗
        tile.addEventListener('click', () => {
          openModalByIndex(i);
        });

        frag.appendChild(tile);
      }

      gridEl.innerHTML = '';
      gridEl.appendChild(frag);
    }

    /**
     * 启动当前可见网格的全员波浪式弹簧动效演示。
     *
     * @returns {void}
     */
    function triggerWaveDemo() {
      if (state.isWaving) {
        stopWaveDemo();
        return;
      }
      const tiles = Array.from(gridEl.querySelectorAll('.icon-tile'));
      if (!tiles.length) return;

      state.isWaving = true;
      waveDemoBtn.classList.add('is-active-pill');
      waveDemoBtn.textContent = '停止波浪';

      tiles.forEach((tile, idx) => {
        const icon = state.filteredIcons[idx];
        const stageBox = tile.querySelector('.icon-stage-box');
        if (!icon || !stageBox) return;

        const delayMs = idx * 48;
        const startTimer = window.setTimeout(() => {
          tile.classList.add('is-wave-active');
          JiggiconsRuntime.play(stageBox, icon, {
            variant: state.variant,
            sound: state.soundEnabled && idx % 4 === 0,
            volume: 0.35,
            overlap: true,
          });
          const endTimer = window.setTimeout(() => {
            tile.classList.remove('is-wave-active');
          }, Math.max(500, icon.motion.ms));
          state.waveTimers.push(endTimer);
        }, delayMs);
        state.waveTimers.push(startTimer);
      });

      const finishTimer = window.setTimeout(() => {
        stopWaveDemo();
      }, tiles.length * 48 + 900);
      state.waveTimers.push(finishTimer);
    }

    /**
     * 刷新居中详情弹窗内的图标舞台、代码预览与按钮高亮状态。
     *
     * @param {boolean} [autoPlay=true] - 渲染后是否立即触发一次弹簧动效与音效
     * @returns {void}
     */
    function renderModalContent(autoPlay = true) {
      if (state.modalFilteredIdx < 0 || state.modalFilteredIdx >= state.filteredIcons.length) {
        return;
      }
      const icon = state.filteredIcons[state.modalFilteredIdx];
      const color = resolveIconColor(icon, state.colorMode, state.customColor);

      modalIndex.textContent = icon.index;
      modalTitle.textContent = icon.name;
      modalTitleZh.textContent = icon.nameZh;
      modalCategory.textContent = CATEGORY_ZH[icon.category] || icon.category;
      modalDuration.textContent = `${icon.motion.ms} ms`;
      modalSoundMat.textContent = formatSoundMaterials(icon);

      modalStageIcon.style.color = color;
      modalStageIcon.innerHTML = JiggiconsRuntime.toSvg(icon, {
        variant: state.modalVariant,
        size: 118,
        uid: 'modal',
      });

      for (const btn of modalVariantBtns) {
        const active = btn.dataset.modalVariant === state.modalVariant;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }

      for (const btn of modalSizeBtns) {
        const active = Number(btn.dataset.modalSize) === state.modalExportSize;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }

      for (const btn of codeTabBtns) {
        const active = btn.dataset.codeTab === state.modalCodeTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }

      modalBakeColorCheckbox.checked = state.modalBakeColor;

      const exportOpts = {
        variant: state.modalVariant,
        size: state.modalExportSize,
        color,
        bakeColor: state.modalBakeColor,
      };
      if (state.modalCodeTab === 'svg') {
        codePreviewEl.textContent = JiggiconsSnippetBuilder.buildSvgSnippet(icon, exportOpts);
      } else if (state.modalCodeTab === 'html') {
        codePreviewEl.textContent = JiggiconsSnippetBuilder.buildHtmlCdnSnippet(icon, exportOpts);
      } else {
        codePreviewEl.textContent = JiggiconsSnippetBuilder.buildNpmSnippet(icon, exportOpts);
      }

      if (autoPlay) {
        JiggiconsRuntime.play(modalStageIcon, icon, {
          variant: state.modalVariant,
          sound: state.soundEnabled,
          volume: 0.9,
        });
      }
    }

    /**
     * 打开指定筛选下标对应的图标居中详情弹窗。
     *
     * @param {number} filteredIdx - 当前 filteredIcons 中的下标
     * @returns {void}
     */
    function openModalByIndex(filteredIdx) {
      if (filteredIdx < 0 || filteredIdx >= state.filteredIcons.length) return;
      stopWaveDemo();
      state.modalFilteredIdx = filteredIdx;
      state.modalVariant = state.variant;
      copyToast.classList.remove('is-visible');
      renderModalContent(true);
      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }

    /**
     * 关闭居中详情弹窗并停止弹窗内残留动效。
     *
     * @returns {void}
     */
    function closeModal() {
      JiggiconsRuntime.stop(modalStageIcon);
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      state.modalFilteredIdx = -1;
    }

    /**
     * 在弹窗内切换上一个或下一个图标。
     *
     * @param {number} delta - 偏移量（-1 或 +1）
     * @returns {void}
     */
    function stepModal(delta) {
      if (state.modalFilteredIdx < 0 || !state.filteredIcons.length) return;
      const len = state.filteredIcons.length;
      state.modalFilteredIdx = (state.modalFilteredIdx + delta + len) % len;
      copyToast.classList.remove('is-visible');
      renderModalContent(true);
    }

    /**
     * 刷新自定义单色色板显隐与选中态。
     *
     * @returns {void}
     */
    function syncColorModeUi() {
      customPaletteBar.classList.toggle('is-hidden', state.colorMode !== 'custom');
      for (const btn of colorModeButtons) {
        const active = btn.dataset.colorMode === state.colorMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
      for (const swatch of swatchButtons) {
        swatch.classList.toggle('is-active', swatch.dataset.swatch.toLowerCase() === state.customColor.toLowerCase());
      }
      customColorInput.value = state.customColor;
    }

    // 4. 绑定顶部工具栏事件（搜索、5 风格、配色、尺寸、音效、波浪演示）
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      renderGrid();
    });

    searchClearBtn.addEventListener('click', () => {
      state.query = '';
      searchInput.value = '';
      renderGrid();
      searchInput.focus();
    });

    resetFilterBtn.addEventListener('click', () => {
      state.category = 'All';
      state.query = '';
      searchInput.value = '';
      renderCategoryBar();
      renderGrid();
    });

    for (const btn of styleButtons) {
      btn.addEventListener('click', () => {
        state.variant = btn.dataset.variant;
        for (const item of styleButtons) {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        }
        renderGrid();
      });
    }

    for (const btn of colorModeButtons) {
      btn.addEventListener('click', () => {
        state.colorMode = btn.dataset.colorMode;
        syncColorModeUi();
        renderGrid();
      });
    }

    for (const swatch of swatchButtons) {
      swatch.addEventListener('click', () => {
        state.customColor = swatch.dataset.swatch;
        state.colorMode = 'custom';
        syncColorModeUi();
        renderGrid();
      });
    }

    customColorInput.addEventListener('input', () => {
      state.customColor = customColorInput.value;
      state.colorMode = 'custom';
      syncColorModeUi();
      renderGrid();
    });

    for (const btn of sizeButtons) {
      btn.addEventListener('click', () => {
        state.gridSize = Number(btn.dataset.size);
        for (const item of sizeButtons) {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        }
        renderGrid();
      });
    }

    soundToggleBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      soundToggleBtn.classList.toggle('is-muted', !state.soundEnabled);
      soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
      soundToggleText.textContent = state.soundEnabled ? '空间音效：开' : '空间音效：关';
      if (!state.soundEnabled) {
        JiggiconsRuntime.stopSound();
      }
    });

    waveDemoBtn.addEventListener('click', triggerWaveDemo);

    // 5. 绑定居中弹窗内所有交互与下载/复制事件
    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });
    modalPrevBtn.addEventListener('click', () => stepModal(-1));
    modalNextBtn.addEventListener('click', () => stepModal(1));

    const replayModalMotion = () => {
      if (state.modalFilteredIdx < 0) return;
      const icon = state.filteredIcons[state.modalFilteredIdx];
      JiggiconsRuntime.play(modalStageIcon, icon, {
        variant: state.modalVariant,
        sound: state.soundEnabled,
        volume: 0.95,
      });
    };

    modalStageBtn.addEventListener('click', replayModalMotion);
    modalReplayBtn.addEventListener('click', replayModalMotion);

    for (const btn of modalVariantBtns) {
      btn.addEventListener('click', () => {
        state.modalVariant = btn.dataset.modalVariant;
        renderModalContent(true);
      });
    }

    for (const btn of modalSizeBtns) {
      btn.addEventListener('click', () => {
        state.modalExportSize = Number(btn.dataset.modalSize);
        renderModalContent(false);
      });
    }

    modalBakeColorCheckbox.addEventListener('change', () => {
      state.modalBakeColor = modalBakeColorCheckbox.checked;
      renderModalContent(false);
    });

    for (const btn of codeTabBtns) {
      btn.addEventListener('click', () => {
        state.modalCodeTab = btn.dataset.codeTab;
        renderModalContent(false);
      });
    }

    modalDownloadBtn.addEventListener('click', () => {
      if (state.modalFilteredIdx < 0) return;
      const icon = state.filteredIcons[state.modalFilteredIdx];
      const color = resolveIconColor(icon, state.colorMode, state.customColor);
      const filename = JiggiconsSnippetBuilder.downloadSvgFile(icon, {
        variant: state.modalVariant,
        size: state.modalExportSize,
        color,
        bakeColor: state.modalBakeColor,
      });
      showToast(`已下载 ${filename}`);
    });

    modalCopyBtn.addEventListener('click', async () => {
      if (state.modalFilteredIdx < 0) return;
      await JiggiconsSnippetBuilder.copyText(codePreviewEl.textContent || '');
      const tabLabel = state.modalCodeTab === 'svg'
        ? 'SVG 源码'
        : state.modalCodeTab === 'html'
          ? 'HTML 调用代码'
          : 'npm 接入代码';
      showToast(`已复制 ${tabLabel}`);
    });

    // 6. 全局键盘快捷键（弹窗打开时支持 Esc / 左右切换 / Space 重播）
    window.addEventListener('keydown', (event) => {
      if (state.modalFilteredIdx < 0) return;
      if (event.key === 'Escape') {
        closeModal();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepModal(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepModal(1);
      } else if (
        event.code === 'Space'
        && event.target.tagName !== 'INPUT'
        && (event.target.tagName !== 'BUTTON' || event.target === modalStageBtn)
      ) {
        event.preventDefault();
        replayModalMotion();
      }
    });

    // 7. 初始渲染
    syncColorModeUi();
    renderCategoryBar();
    renderGrid();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
}(window));
