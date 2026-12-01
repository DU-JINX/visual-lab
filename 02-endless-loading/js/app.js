/**
 * 02 Endless Loading — 主页面交互控制器。
 * 负责：
 * 1. 构建 1:1 原帖竖幅 6×9 海报矩阵舞台与 54 卡片分类画廊双模式；
 * 2. 管理原版纯黑暗色 / Visual Lab 暖石浅色双主题实时切换；
 * 3. 驱动统一 rAF 动画时钟、倍速控制、单步检视与居中聚焦弹窗代码导出。
 */
(function initEndlessApp(globalScope) {
  'use strict';

  const { EndlessUtils, EndlessRegistry, EndlessSnippetBuilder } = globalScope;

  /**
   * 动效流派筛选元数据列表。
   */
  const CATEGORIES = Object.freeze([
    { key: 'all', name: '全部动效' },
    { key: 'cosmos', name: '天体与彗星' },
    { key: 'polyhedra', name: '立体与多面' },
    { key: 'physics', name: '摆锤与碰撞' },
    { key: 'waves', name: '波形与螺旋' },
    { key: 'mandala', name: '点阵与涟漪' },
  ]);

  /**
   * 挂载 1:1 原帖 6×9 无边框竖幅海报矩阵。
   *
   * @param {HTMLElement} matrixEl - 海报网格容器
   * @param {Array<object>} loaders - 全部 54 个 Loader 定义
   * @param {function(object): void} onHover - 悬停单格更新底部状态提示回调
   * @param {function(string): void} onSelect - 点击单格打开聚焦弹窗回调
   * @returns {Array<{render: function(number): void}>} 54 个渲染实例
   */
  function mountPosterMatrix(matrixEl, loaders, onHover, onSelect) {
    const instances = [];
    matrixEl.innerHTML = '';

    for (const def of loaders) {
      const cellBtn = document.createElement('button');
      cellBtn.type = 'button';
      cellBtn.className = 'poster-cell';
      cellBtn.dataset.loaderId = def.id;
      cellBtn.setAttribute('aria-label', `${def.index} R${def.row}C${def.col} ${def.label}（${def.titleZh}）`);

      const host = document.createElement('div');
      host.style.width = '100%';
      host.style.height = '100%';
      host.style.display = 'grid';
      host.style.placeItems = 'center';
      cellBtn.appendChild(host);

      cellBtn.addEventListener('mouseenter', () => onHover(def));
      cellBtn.addEventListener('focus', () => onHover(def));
      cellBtn.addEventListener('click', () => onSelect(def.id));

      matrixEl.appendChild(cellBtn);
      instances.push(def.create(host));
    }

    return instances;
  }

  /**
   * 挂载 54 卡片画廊与流派筛选器。
   *
   * @param {HTMLElement} filterBarEl - 分类筛选容器
   * @param {HTMLElement} gridEl - 卡片网格容器
   * @param {Array<object>} loaders - 全部 54 个 Loader 定义
   * @param {function(string): void} onSelect - 点击卡片打开弹窗回调
   * @param {function(string): void} onFilterChange - 切换分类回调
   * @returns {Array<{category: string, cardEl: HTMLElement, instance: {render: function(number): void}}>} 卡片记录数组
   */
  function mountGalleryView(filterBarEl, gridEl, loaders, onSelect, onFilterChange) {
    // 1. 渲染顶部分类筛选按钮及实时计数
    filterBarEl.innerHTML = '';
    for (const cat of CATEGORIES) {
      const count = cat.key === 'all'
        ? loaders.length
        : loaders.filter((item) => item.category === cat.key).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill${cat.key === 'all' ? ' is-active' : ''}`;
      btn.dataset.category = cat.key;
      btn.innerHTML = `<span>${cat.name}</span><span class="filter-count">${count}</span>`;
      btn.addEventListener('click', () => onFilterChange(cat.key));
      filterBarEl.appendChild(btn);
    }

    // 2. 渲染全部 54 张独立编号卡片
    const records = [];
    gridEl.innerHTML = '';

    for (const def of loaders) {
      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.className = 'loader-card';
      cardEl.dataset.loaderId = def.id;
      cardEl.setAttribute('aria-label', `放大检视 ${def.index} ${def.label}（${def.titleZh}）`);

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
   * 启动主页面控制器并绑定所有交互事件。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 校验 54 个动效模块注册完整性
    const allLoaders = EndlessRegistry.getAll();
    if (allLoaders.length !== 54) {
      throw new Error(`Endless Loading 模块数量异常：期望 54 个，实际已注册 ${allLoaders.length} 个。`);
    }

    // 2. 获取 DOM 节点引用
    const posterSection = document.getElementById('poster-section');
    const posterMatrix = document.getElementById('poster-matrix');
    const posterHudText = document.getElementById('poster-hud-text');
    const gallerySection = document.getElementById('gallery-section');
    const filterBar = document.getElementById('filter-bar');
    const loadersGrid = document.getElementById('loaders-grid');

    const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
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
    const modalFile = document.getElementById('modal-file');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalPrevBtn = document.getElementById('modal-prev');
    const modalNextBtn = document.getElementById('modal-next');
    const modalStepBackBtn = document.getElementById('modal-step-back');
    const modalStepFwdBtn = document.getElementById('modal-step-fwd');
    const modalCopyBtn = document.getElementById('modal-copy-code');
    const copyToast = document.getElementById('copy-toast');

    // 3. 初始化应用状态与全局统一时钟
    const clock = new EndlessRegistry.AnimationClock();
    const state = {
      mode: 'poster',
      theme: 'dark',
      activeCategory: 'all',
      activeModalIndex: -1,
      modalInstance: null,
    };

    /**
     * 更新海报底部的实时指示状态条文案。
     *
     * @param {object} def - 当前悬停或聚焦的 Loader 定义
     * @returns {void}
     */
    function updatePosterHud(def) {
      posterHudText.innerHTML = `<strong>#${def.index} · R${def.row}C${def.col}</strong> ${def.label}（${def.titleZh}）· 点击任意单格放大检视或导出独立 HTML`;
    }

    /**
     * 打开指定 ID 的居中聚焦检视弹窗。
     *
     * @param {string} loaderId - Loader 唯一 ID
     * @returns {void}
     */
    function openModalById(loaderId) {
      const idx = allLoaders.findIndex((item) => item.id === loaderId);
      if (idx === -1) {
        return;
      }
      state.activeModalIndex = idx;
      const def = allLoaders[idx];

      modalIndex.textContent = def.index;
      modalCoord.textContent = `R${def.row} · C${def.col}`;
      modalTitle.textContent = def.label;
      modalTitleZh.textContent = def.titleZh;
      modalSummary.textContent = def.summary;
      modalCycle.textContent = `${def.cycleSeconds.toFixed(2)}s`;
      modalFile.textContent = `js/loaders/${def.index}-${def.id}.js`;

      state.modalInstance = def.create(modalStage);
      state.modalInstance.render(clock.elapsedSeconds);
      copyToast.classList.remove('is-visible');

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }

    /**
     * 关闭居中聚焦检视弹窗。
     *
     * @returns {void}
     */
    function closeModal() {
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      state.activeModalIndex = -1;
      state.modalInstance = null;
    }

    /**
     * 在聚焦弹窗内前后切换相邻的 Loader。
     *
     * @param {number} offset - 步进偏移（-1 或 +1）
     * @returns {void}
     */
    function switchModal(offset) {
      if (state.activeModalIndex < 0) {
        return;
      }
      const nextIdx = (state.activeModalIndex + offset + allLoaders.length) % allLoaders.length;
      openModalById(allLoaders[nextIdx].id);
    }

    /**
     * 切换画廊流派筛选分类。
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

    // 4. 挂载双视图并订阅时钟（仅驱动当前可见视图，确保 60/120fps 低开销）
    const posterInstances = mountPosterMatrix(posterMatrix, allLoaders, updatePosterHud, openModalById);
    const galleryRecords = mountGalleryView(filterBar, loadersGrid, allLoaders, openModalById, applyCategoryFilter);
    updatePosterHud(allLoaders[0]);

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

    // 5. 绑定展示模式切换与深浅主题切换
    /**
     * 切换主展示模式（poster 或 gallery）。
     *
     * @param {'poster'|'gallery'} nextMode - 目标展示模式
     * @returns {void}
     */
    function setMode(nextMode) {
      state.mode = nextMode;
      const isPoster = nextMode === 'poster';
      posterSection.classList.toggle('is-hidden', !isPoster);
      gallerySection.classList.toggle('is-hidden', isPoster);

      for (const btn of modeButtons) {
        const active = btn.dataset.mode === nextMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
      clock.notify(0);
    }

    /**
     * 切换深浅视觉主题（dark 原帖纯黑 / light 暖石浅色）。
     *
     * @param {'dark'|'light'} nextTheme - 目标主题
     * @returns {void}
     */
    function setTheme(nextTheme) {
      state.theme = nextTheme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      EndlessUtils.setTheme(state.theme);

      for (const btn of themeButtons) {
        const active = btn.dataset.themeOpt === state.theme;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
      clock.notify(0);
    }

    for (const btn of modeButtons) {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    }
    for (const btn of themeButtons) {
      btn.addEventListener('click', () => setTheme(btn.dataset.themeOpt));
    }

    // 6. 绑定播放/暂停、倍速调节、单步检视与代码复制事件
    /**
     * 同步顶部播放/暂停按钮文案与状态样式。
     *
     * @returns {void}
     */
    function syncPlayButtonUi() {
      playToggleBtn.classList.toggle('is-paused', !clock.playing);
      playToggleText.textContent = clock.playing ? '暂停动效' : '继续播放';
    }

    playToggleBtn.addEventListener('click', () => {
      clock.togglePlaying();
      syncPlayButtonUi();
    });

    for (const btn of speedButtons) {
      btn.addEventListener('click', () => {
        clock.setSpeed(Number(btn.dataset.speed));
        for (const item of speedButtons) {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        }
      });
    }

    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (event) => {
      if (event.target === modalBackdrop) {
        closeModal();
      }
    });
    modalPrevBtn.addEventListener('click', () => switchModal(-1));
    modalNextBtn.addEventListener('click', () => switchModal(1));

    modalStepBackBtn.addEventListener('click', () => {
      clock.setPlaying(false);
      syncPlayButtonUi();
      clock.step(-0.06);
    });

    modalStepFwdBtn.addEventListener('click', () => {
      clock.setPlaying(false);
      syncPlayButtonUi();
      clock.step(0.06);
    });

    modalCopyBtn.addEventListener('click', async () => {
      if (state.activeModalIndex < 0) {
        return;
      }
      const def = allLoaders[state.activeModalIndex];
      const htmlCode = EndlessSnippetBuilder.buildStandaloneHtml(def, state.theme);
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

    // 7. 绑定全局快捷键（Space 播放暂停，Esc 关闭弹窗，左右方向键切换卡片）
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
        syncPlayButtonUi();
      }
    });

    // 8. 启动统一动画主时钟
    syncPlayButtonUi();
    clock.start();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
}(window));
