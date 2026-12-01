/**
 * 05 Dot-Matrix Thinking — 主页面交互控制器。
 * 负责：
 * 1. 构建 6×6 OLED 海报矩阵舞台与 36 卡片分类画廊双模式；
 * 2. 管理 5×5 / 7×7 / 9×9 点阵密度、多色霓虹 / 极简单色与暗黑 / 暖石主题联动；
 * 3. 驱动统一 rAF 时钟、海报聚光灯高光、居中聚焦弹窗与单模块独立 HTML 导出。
 */
(function initDotMatrixApp(globalScope) {
  'use strict';

  const { DotMatrixUtils, DotMatrixRegistry, DotMatrixSnippetBuilder } = globalScope;

  /**
   * 6 大算法流派筛选定义。
   */
  const CATEGORIES = Object.freeze([
    { key: 'all', name: '全部点阵' },
    { key: 'ripples', name: '波纹与脉冲' },
    { key: 'vortex', name: '螺旋与雷达' },
    { key: 'waves', name: '错峰与行波' },
    { key: 'geometry', name: '几何与十字' },
    { key: 'orbits', name: '粒子与轨道' },
    { key: 'fields', name: '场域与神经' },
  ]);

  /**
   * 挂载 6×6 海报矩阵舞台，每格包含 OLED 点阵画布与 Thinking 底部文案。
   *
   * @param {HTMLElement} matrixEl - 6×6 网格容器
   * @param {Array<object>} patterns - 全部 36 个点阵定义
   * @param {function(object): void} onHover - 悬停更新 HUD 回调
   * @param {function(string): void} onSelect - 点击打开弹窗回调
   * @returns {Array<{ render: function(number): void }>} 36 个海报渲染实例
   */
  function mountPosterMatrix(matrixEl, patterns, onHover, onSelect) {
    const instances = [];
    matrixEl.innerHTML = '';

    for (const def of patterns) {
      const cellBtn = document.createElement('button');
      cellBtn.type = 'button';
      cellBtn.className = 'poster-cell';
      cellBtn.dataset.patternId = def.id;
      cellBtn.setAttribute('aria-label', `${def.index} R${def.row}C${def.col} ${def.label}（${def.titleZh}）`);

      const stage = document.createElement('div');
      stage.className = 'poster-cell-stage';

      const caption = document.createElement('span');
      caption.className = 'poster-cell-caption';
      caption.textContent = 'Thinking';

      cellBtn.appendChild(stage);
      cellBtn.appendChild(caption);

      cellBtn.addEventListener('mouseenter', () => onHover(def));
      cellBtn.addEventListener('focus', () => onHover(def));
      cellBtn.addEventListener('click', () => onSelect(def.id));

      matrixEl.appendChild(cellBtn);
      instances.push(def.create(stage));
    }

    return instances;
  }

  /**
   * 挂载 36 卡片分类画廊与顶部流派筛选按钮组。
   *
   * @param {HTMLElement} filterBarEl - 筛选条容器
   * @param {HTMLElement} gridEl - 卡片网格容器
   * @param {Array<object>} patterns - 全部 36 个点阵定义
   * @param {function(string): void} onSelect - 点击卡片回调
   * @param {function(string): void} onFilterChange - 切换分类回调
   * @returns {Array<{ category: string, cardEl: HTMLElement, instance: { render: function(number): void } }>} 卡片实例集合
   */
  function mountGalleryView(filterBarEl, gridEl, patterns, onSelect, onFilterChange) {
    // 1. 生成流派筛选按钮与数量角标
    filterBarEl.innerHTML = '';
    for (const cat of CATEGORIES) {
      const count = cat.key === 'all'
        ? patterns.length
        : patterns.filter((item) => item.category === cat.key).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill${cat.key === 'all' ? ' is-active' : ''}`;
      btn.dataset.category = cat.key;
      btn.innerHTML = `<span>${cat.name}</span><span class="filter-count">${count}</span>`;
      btn.addEventListener('click', () => onFilterChange(cat.key));
      filterBarEl.appendChild(btn);
    }

    // 2. 挂载全部 36 张带编号的独立点阵卡片
    const records = [];
    gridEl.innerHTML = '';

    for (const def of patterns) {
      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.className = 'loader-card';
      cardEl.dataset.patternId = def.id;
      cardEl.setAttribute('aria-label', `检视 ${def.index} ${def.label}（${def.titleZh}）`);

      const canvasWrap = document.createElement('div');
      canvasWrap.className = 'loader-canvas-wrap';

      const footer = document.createElement('div');
      footer.className = 'loader-card-footer';
      footer.innerHTML = `<span class="loader-card-index">${def.index}</span><span class="loader-card-label">${def.label}</span>`;

      cardEl.appendChild(canvasWrap);
      cardEl.appendChild(footer);
      cardEl.addEventListener('click', () => onSelect(def.id));

      gridEl.appendChild(cardEl);
      records.push({
        category: def.category,
        cardEl,
        instance: def.create(canvasWrap),
      });
    }

    return records;
  }

  /**
   * 启动主页面控制器并绑定全部视图与弹窗交互。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 校验 36 个点阵策略注册完整性
    const allPatterns = DotMatrixRegistry.getAll();
    if (allPatterns.length !== 36) {
      throw new Error(`Dot-Matrix Thinking 模块数量异常：期望 36 个，实际已注册 ${allPatterns.length} 个。`);
    }

    // 2. 收集 DOM 节点引用
    const posterSection = document.getElementById('poster-section');
    const posterFrame = document.getElementById('poster-frame');
    const posterMatrix = document.getElementById('poster-matrix');
    const posterHudText = document.getElementById('poster-hud-text');
    const posterDensityTag = document.getElementById('poster-density-tag');
    const gallerySection = document.getElementById('gallery-section');
    const filterBar = document.getElementById('filter-bar');
    const loadersGrid = document.getElementById('loaders-grid');

    const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
    const gridSizeButtons = Array.from(document.querySelectorAll('[data-grid-size]'));
    const colorButtons = Array.from(document.querySelectorAll('[data-color-mode]'));
    const themeButtons = Array.from(document.querySelectorAll('[data-theme-opt]'));
    const speedButtons = Array.from(document.querySelectorAll('[data-speed]'));
    const playToggleBtn = document.getElementById('btn-play-toggle');
    const playToggleText = document.getElementById('play-toggle-text');

    const modalBackdrop = document.getElementById('focus-modal');
    const modalStage = document.getElementById('modal-stage');
    const modalIndex = document.getElementById('modal-index');
    const modalCoord = document.getElementById('modal-coord');
    const modalTitle = document.getElementById('modal-title');
    const modalTitleZh = document.getElementById('modal-title-zh');
    const modalSummary = document.getElementById('modal-summary');
    const modalCycle = document.getElementById('modal-cycle');
    const modalSpec = document.getElementById('modal-spec');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalPrevBtn = document.getElementById('modal-prev');
    const modalNextBtn = document.getElementById('modal-next');
    const modalStepBackBtn = document.getElementById('modal-step-back');
    const modalStepFwdBtn = document.getElementById('modal-step-fwd');
    const modalCopyBtn = document.getElementById('modal-copy-code');
    const copyToast = document.getElementById('copy-toast');

    // 3. 初始化统一时钟与应用状态
    const clock = new DotMatrixRegistry.AnimationClock();
    const state = {
      mode: 'poster',
      activeCategory: 'all',
      activeModalIndex: -1,
      modalInstance: null,
    };

    /**
     * 更新海报底部的悬停 HUD 提示文案。
     *
     * @param {object} def - 当前悬停或聚焦的点阵定义
     * @returns {void}
     */
    function updatePosterHud(def) {
      posterHudText.innerHTML = `<strong>#${def.index} · R${def.row}C${def.col}</strong> ${def.label}（${def.titleZh}）· 点击任意单格放大检视或导出独立 HTML`;
    }

    /**
     * 更新弹窗内的当前点阵规格文本。
     *
     * @param {object} def - 点阵定义
     * @returns {void}
     */
    function refreshModalSpec(def) {
      const cfg = DotMatrixUtils.getConfig();
      const colorText = cfg.colorMode === 'mono' ? 'mono' : def.paletteKey;
      modalSpec.textContent = `${cfg.gridSize}×${cfg.gridSize} · ${colorText}`;
    }

    /**
     * 打开指定 ID 点阵动效的居中聚焦弹窗。
     *
     * @param {string} patternId - 点阵唯一 ID
     * @returns {void}
     */
    function openModalById(patternId) {
      const idx = allPatterns.findIndex((item) => item.id === patternId);
      if (idx === -1) return;
      state.activeModalIndex = idx;
      const def = allPatterns[idx];

      if (state.modalInstance && typeof state.modalInstance.destroy === 'function') {
        state.modalInstance.destroy();
      }

      modalIndex.textContent = def.index;
      modalCoord.textContent = `R${def.row} · C${def.col}`;
      modalTitle.textContent = def.label;
      modalTitleZh.textContent = def.titleZh;
      modalSummary.textContent = def.summary;
      modalCycle.textContent = `${def.cycleSeconds.toFixed(2)}s`;
      refreshModalSpec(def);

      state.modalInstance = def.create(modalStage);
      state.modalInstance.render(clock.elapsedSeconds);
      copyToast.classList.remove('is-visible');

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }

    /**
     * 关闭聚焦弹窗并销毁临时画布监听。
     *
     * @returns {void}
     */
    function closeModal() {
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      state.activeModalIndex = -1;
      if (state.modalInstance && typeof state.modalInstance.destroy === 'function') {
        state.modalInstance.destroy();
      }
      state.modalInstance = null;
    }

    /**
     * 在弹窗中切换相邻点阵动效。
     *
     * @param {number} offset - 步进偏移（-1 或 +1）
     * @returns {void}
     */
    function switchModal(offset) {
      if (state.activeModalIndex < 0) return;
      const nextIdx = (state.activeModalIndex + offset + allPatterns.length) % allPatterns.length;
      openModalById(allPatterns[nextIdx].id);
    }

    /**
     * 应用画廊流派筛选分类。
     *
     * @param {string} categoryKey - 流派键名
     * @returns {void}
     */
    function applyCategoryFilter(categoryKey) {
      state.activeCategory = categoryKey;
      const filterBtns = Array.from(filterBar.querySelectorAll('.filter-pill'));
      for (const btn of filterBtns) {
        btn.classList.toggle('is-active', btn.dataset.category === categoryKey);
      }
      for (const rec of galleryRecords) {
        const match = categoryKey === 'all' || rec.category === categoryKey;
        rec.cardEl.classList.toggle('is-hidden', !match);
      }
      clock.notify(0);
    }

    // 4. 挂载双视图并仅驱动当前可见视图，确保低 CPU 占用与高帧率
    const posterInstances = mountPosterMatrix(posterMatrix, allPatterns, updatePosterHud, openModalById);
    const galleryRecords = mountGalleryView(filterBar, loadersGrid, allPatterns, openModalById, applyCategoryFilter);
    updatePosterHud(allPatterns[0]);

    // 海报聚光灯跟随鼠标坐标
    posterFrame.addEventListener('pointermove', (event) => {
      const rect = posterFrame.getBoundingClientRect();
      posterFrame.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      posterFrame.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });

    clock.subscribe((elapsedSeconds) => {
      if (state.mode === 'poster') {
        for (let i = 0; i < posterInstances.length; i += 1) {
          posterInstances[i].render(elapsedSeconds);
        }
      } else {
        for (let i = 0; i < galleryRecords.length; i += 1) {
          const rec = galleryRecords[i];
          if (state.activeCategory === 'all' || rec.category === state.activeCategory) {
            rec.instance.render(elapsedSeconds);
          }
        }
      }
      if (state.modalInstance) {
        state.modalInstance.render(elapsedSeconds);
      }
    });

    // 5. 绑定分段控件交互事件
    /**
     * 同步分段按钮组激活状态。
     *
     * @param {Array<HTMLButtonElement>} buttons - 按钮集合
     * @param {string} datasetKey - dataset 属性名
     * @param {string} activeVal - 激活值
     * @returns {void}
     */
    function syncSegmentGroup(buttons, datasetKey, activeVal) {
      for (const btn of buttons) {
        const active = btn.dataset[datasetKey] === activeVal;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }

    for (const btn of modeButtons) {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        const isPoster = state.mode === 'poster';
        posterSection.classList.toggle('is-hidden', !isPoster);
        gallerySection.classList.toggle('is-hidden', isPoster);
        syncSegmentGroup(modeButtons, 'mode', state.mode);
        clock.notify(0);
      });
    }

    for (const btn of gridSizeButtons) {
      btn.addEventListener('click', () => {
        const nextSize = Number(btn.dataset.gridSize);
        DotMatrixUtils.setGridSize(nextSize);
        posterDensityTag.textContent = `${nextSize} × ${nextSize} OLED GRID`;
        syncSegmentGroup(gridSizeButtons, 'gridSize', String(nextSize));
        if (state.activeModalIndex >= 0) {
          refreshModalSpec(allPatterns[state.activeModalIndex]);
        }
        clock.notify(0);
      });
    }

    for (const btn of colorButtons) {
      btn.addEventListener('click', () => {
        DotMatrixUtils.setColorMode(btn.dataset.colorMode);
        syncSegmentGroup(colorButtons, 'colorMode', btn.dataset.colorMode);
        if (state.activeModalIndex >= 0) {
          refreshModalSpec(allPatterns[state.activeModalIndex]);
        }
        clock.notify(0);
      });
    }

    for (const btn of themeButtons) {
      btn.addEventListener('click', () => {
        const nextTheme = btn.dataset.themeOpt === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        DotMatrixUtils.setTheme(nextTheme);
        syncSegmentGroup(themeButtons, 'themeOpt', nextTheme);
        clock.notify(0);
      });
    }

    for (const btn of speedButtons) {
      btn.addEventListener('click', () => {
        clock.setSpeed(Number(btn.dataset.speed));
        syncSegmentGroup(speedButtons, 'speed', btn.dataset.speed);
      });
    }

    // 6. 绑定播放暂停、逐帧检视、快捷键与单模块 HTML 复制导出
    /**
     * 刷新播放/暂停按钮状态。
     *
     * @returns {void}
     */
    function syncPlayUi() {
      playToggleBtn.classList.toggle('is-paused', !clock.playing);
      playToggleText.textContent = clock.playing ? '暂停动效' : '继续播放';
    }

    playToggleBtn.addEventListener('click', () => {
      clock.togglePlaying();
      syncPlayUi();
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (event) => {
      if (event.target === modalBackdrop) closeModal();
    });
    modalPrevBtn.addEventListener('click', () => switchModal(-1));
    modalNextBtn.addEventListener('click', () => switchModal(1));

    modalStepBackBtn.addEventListener('click', () => {
      clock.setPlaying(false);
      syncPlayUi();
      clock.step(-0.06);
    });
    modalStepFwdBtn.addEventListener('click', () => {
      clock.setPlaying(false);
      syncPlayUi();
      clock.step(0.06);
    });

    modalCopyBtn.addEventListener('click', async () => {
      if (state.activeModalIndex < 0) return;
      const def = allPatterns[state.activeModalIndex];
      const htmlCode = DotMatrixSnippetBuilder.buildStandaloneHtml(def, DotMatrixUtils.getConfig());
      try {
        await navigator.clipboard.writeText(htmlCode);
      } catch (_err) {
        const tempArea = document.createElement('textarea');
        tempArea.value = htmlCode;
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempArea);
      }
      copyToast.classList.add('is-visible');
      window.setTimeout(() => copyToast.classList.remove('is-visible'), 2200);
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.activeModalIndex >= 0) {
        closeModal();
        return;
      }
      if (event.key === 'ArrowLeft' && state.activeModalIndex >= 0) {
        event.preventDefault();
        switchModal(-1);
        return;
      }
      if (event.key === 'ArrowRight' && state.activeModalIndex >= 0) {
        event.preventDefault();
        switchModal(1);
        return;
      }
      if (event.code === 'Space' && event.target.tagName !== 'BUTTON') {
        event.preventDefault();
        clock.togglePlaying();
        syncPlayUi();
      }
    });

    // 7. 启动统一主时钟
    syncPlayUi();
    clock.start();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
}(window));
