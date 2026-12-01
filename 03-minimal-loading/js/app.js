/**
 * 02 Minimal Loading — 主页面交互与原片分步舞台控制器。
 * 负责：
 * 1. 还原原视频 19.8 秒（6 步 × 3.3 秒：2.2 秒静止鉴赏 + 1.1 秒五次缓动横滑）的 3×3 无框画廊舞台；
 * 2. 提供 18 宫格静态总览画廊切换、倍速控制、舞台锁定与手动翻列；
 * 3. 驱动居中聚焦弹窗（放大检视、逐帧回退/前进、前后切换、一键导出零依赖独立 HTML）。
 */
(function initMinimalLoadingApp(globalScope) {
  'use strict';

  const { MinimalLoaderRegistry, MinimalSnippetBuilder, MinimalSvgUtils } = globalScope;

  /** 原片 6 列分步循环参数：每步 3.3s（2.2s 静止驻留 + 1.1s 缓动横滑），整轮 19.8s */
  const TOTAL_COLUMNS = 6;
  const ROWS_PER_COLUMN = 3;
  const STEP_HOLD_SECONDS = 2.2;
  const STEP_SLIDE_SECONDS = 1.1;
  const STEP_TOTAL_SECONDS = STEP_HOLD_SECONDS + STEP_SLIDE_SECONDS;
  const STAGE_LOOP_SECONDS = TOTAL_COLUMNS * STEP_TOTAL_SECONDS;

  /**
   * 构建 1:1 舞台无框单元格 DOM。
   *
   * @param {object} def - Loader 定义对象
   * @param {function(string): void} onSelect - 点击回调
   * @returns {{cellEl: HTMLButtonElement, canvasHost: HTMLDivElement}} 舞台单元与画布节点
   */
  function createStageCell(def, onSelect) {
    const cellEl = document.createElement('button');
    cellEl.type = 'button';
    cellEl.className = 'stage-cell';
    cellEl.dataset.loaderId = def.id;
    cellEl.setAttribute('aria-label', `放大查看 ${def.index} ${def.label}（${def.titleZh}）`);

    const canvasHost = document.createElement('div');
    canvasHost.className = 'loader-canvas-wrap';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'stage-cell-label';
    labelSpan.textContent = def.label;

    cellEl.appendChild(canvasHost);
    cellEl.appendChild(labelSpan);
    cellEl.addEventListener('click', () => onSelect(def.id));
    return { cellEl, canvasHost };
  }

  /**
   * 构建 18 宫格画廊卡片 DOM。
   *
   * @param {object} def - Loader 定义对象
   * @param {function(string): void} onSelect - 点击回调
   * @returns {{cardEl: HTMLButtonElement, canvasHost: HTMLDivElement}} 卡片与画布节点
   */
  function createGridCard(def, onSelect) {
    const cardEl = document.createElement('button');
    cardEl.type = 'button';
    cardEl.className = 'loader-card';
    cardEl.dataset.loaderId = def.id;
    cardEl.setAttribute('aria-label', `放大查看 ${def.index} ${def.label}（${def.titleZh}）`);

    const canvasHost = document.createElement('div');
    canvasHost.className = 'loader-canvas-wrap';

    const footer = document.createElement('div');
    footer.className = 'loader-card-footer';

    const indexSpan = document.createElement('span');
    indexSpan.className = 'loader-card-index';
    indexSpan.textContent = def.index;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'loader-card-label';
    labelSpan.textContent = def.label;

    footer.appendChild(indexSpan);
    footer.appendChild(labelSpan);
    cardEl.appendChild(canvasHost);
    cardEl.appendChild(footer);
    cardEl.addEventListener('click', () => onSelect(def.id));
    return { cardEl, canvasHost };
  }

  /**
   * 挂载 1:1 原片分步横滑舞台（复制两组 6 列实现 6→1 零跳变循环）。
   *
   * @param {HTMLElement} trackEl - 轨道容器
   * @param {Array<object>} allLoaders - 18 个 Loader 定义
   * @param {function(string): void} onSelect - 点击回调
   * @returns {{instances: Array<{render: function(number): void}>, measureColumnWidth: function(): number}} 实例集与单列宽度测量器
   */
  function mountStageView(trackEl, allLoaders, onSelect) {
    // 1. 按原片列序切分为 6 列 × 3 行
    const columns = [];
    for (let i = 0; i < allLoaders.length; i += ROWS_PER_COLUMN) {
      columns.push(allLoaders.slice(i, i + ROWS_PER_COLUMN));
    }

    // 2. 挂载双倍列以支撑第 6 列平滑过渡回第 1 列
    const instances = [];
    trackEl.innerHTML = '';

    for (let copyIdx = 0; copyIdx < 2; copyIdx += 1) {
      for (const colDefs of columns) {
        const colEl = document.createElement('div');
        colEl.className = 'marquee-column';
        for (const def of colDefs) {
          const { cellEl, canvasHost } = createStageCell(def, onSelect);
          colEl.appendChild(cellEl);
          instances.push(def.create(canvasHost));
        }
        trackEl.appendChild(colEl);
      }
    }

    // 3. 动态测量单列精确像素步幅
    const measureColumnWidth = () => {
      const col0 = trackEl.children[0];
      const col1 = trackEl.children[1];
      if (!col0 || !col1) {
        return 1;
      }
      return col1.offsetLeft - col0.offsetLeft;
    };

    return { instances, measureColumnWidth };
  }

  /**
   * 挂载 18 宫格总览画廊。
   *
   * @param {HTMLElement} gridEl - 宫格容器
   * @param {Array<object>} allLoaders - 18 个 Loader 定义
   * @param {function(string): void} onSelect - 点击回调
   * @returns {Array<{render: function(number): void}>} 宫格动效实例列表
   */
  function mountGridView(gridEl, allLoaders, onSelect) {
    const instances = [];
    gridEl.innerHTML = '';

    for (const def of allLoaders) {
      const { cardEl, canvasHost } = createGridCard(def, onSelect);
      gridEl.appendChild(cardEl);
      instances.push(def.create(canvasHost));
    }

    return instances;
  }

  /**
   * 根据原片 19.8s 周期内的时间点，计算当前横向列偏移量（0 ~ 6 列）。
   *
   * @param {number} loopTime - [0, 19.8) 区间内的周期时间
   * @returns {number} 连续列偏移量 [0, 6)
   */
  function computeSteppedColumnOffset(loopTime) {
    const stepIndex = Math.floor(loopTime / STEP_TOTAL_SECONDS);
    const localTime = loopTime - stepIndex * STEP_TOTAL_SECONDS;
    if (localTime <= STEP_HOLD_SECONDS) {
      return stepIndex;
    }
    const slideProgress = (localTime - STEP_HOLD_SECONDS) / STEP_SLIDE_SECONDS;
    return stepIndex + MinimalSvgUtils.easeInOutQuint(slideProgress);
  }

  /**
   * 应用初始化主流程。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 校验 18 个 Loader 注册状态
    const allLoaders = MinimalLoaderRegistry.getAll();
    if (allLoaders.length === 0) {
      throw new Error('未检测到已注册的 Minimal Loader 模块，请检查脚本加载顺序。');
    }

    // 2. 获取页面核心交互节点
    const marqueeSection = document.getElementById('marquee-section');
    const marqueeTrack = document.getElementById('marquee-track');
    const stageProgressBar = document.getElementById('stage-progress-bar');
    const gridSection = document.getElementById('grid-section');
    const gridContainer = document.getElementById('loaders-grid');

    const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
    const speedButtons = Array.from(document.querySelectorAll('[data-speed]'));
    const playToggleBtn = document.getElementById('btn-play-toggle');
    const playToggleText = document.getElementById('play-toggle-text');
    const marqueeLockBtn = document.getElementById('btn-marquee-lock');
    const prevColBtn = document.getElementById('btn-prev-col');
    const nextColBtn = document.getElementById('btn-next-col');

    const modalBackdrop = document.getElementById('focus-modal');
    const modalStage = document.getElementById('modal-stage');
    const modalIndex = document.getElementById('modal-index');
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

    // 3. 初始化统一动画时钟与视图状态
    const clock = new MinimalLoaderRegistry.AnimationClock();
    const state = {
      mode: 'marquee',
      stageLocked: false,
      stageLoopTime: 0,
      activeModalIndex: -1,
      modalInstance: null,
    };

    /**
     * 打开指定 Loader 的居中聚焦弹窗。
     *
     * @param {string} loaderId - Loader 唯一标识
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
      modalTitle.textContent = def.label;
      modalTitleZh.textContent = def.titleZh;
      modalSummary.textContent = def.summary;
      modalCycle.textContent = `${def.cycleSeconds.toFixed(2).replace(/\.?0+$/, '')}s`;
      modalFile.textContent = `js/loaders/${def.index}-${def.id}.js`;

      state.modalInstance = def.create(modalStage);
      state.modalInstance.render(clock.elapsedSeconds);
      copyToast.classList.remove('is-visible');

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }

    /**
     * 关闭居中聚焦弹窗。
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
     * 在聚焦弹窗内切换上一个或下一个动效。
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
     * 同步舞台锁定按钮文案与高亮态。
     *
     * @returns {void}
     */
    function syncLockButtonUi() {
      marqueeLockBtn.classList.toggle('is-muted-active', state.stageLocked);
      marqueeLockBtn.textContent = state.stageLocked ? '恢复轮播' : '锁定舞台';
    }

    // 4. 挂载双视图并订阅全局 rAF 时钟（按需渲染当前可见视图）
    const stageView = mountStageView(marqueeTrack, allLoaders, openModalById);
    const gridInstances = mountGridView(gridContainer, allLoaders, openModalById);

    clock.subscribe((elapsedSeconds, deltaSeconds) => {
      if (state.mode === 'marquee') {
        if (!state.stageLocked) {
          state.stageLoopTime = MinimalSvgUtils.mod(state.stageLoopTime + deltaSeconds, STAGE_LOOP_SECONDS);
        }
        const colOffset = computeSteppedColumnOffset(state.stageLoopTime);
        const colWidth = stageView.measureColumnWidth();
        const translateX = -(colOffset * colWidth);
        marqueeTrack.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;
        stageProgressBar.style.width = `${((state.stageLoopTime / STAGE_LOOP_SECONDS) * 100).toFixed(2)}%`;

        for (let i = 0; i < stageView.instances.length; i += 1) {
          stageView.instances[i].render(elapsedSeconds);
        }
      } else {
        for (let i = 0; i < gridInstances.length; i += 1) {
          gridInstances[i].render(elapsedSeconds);
        }
      }

      if (state.modalInstance) {
        state.modalInstance.render(elapsedSeconds);
      }
    });

    // 5. 绑定展示模式切换
    /**
     * 切换分步舞台与 18 宫格画廊视图。
     *
     * @param {'marquee'|'grid'} nextMode - 目标模式
     * @returns {void}
     */
    function setMode(nextMode) {
      state.mode = nextMode;
      const isMarquee = nextMode === 'marquee';

      marqueeSection.classList.toggle('is-hidden', !isMarquee);
      gridSection.classList.toggle('is-hidden', isMarquee);
      marqueeLockBtn.classList.toggle('is-hidden', !isMarquee);

      for (const btn of modeButtons) {
        const active = btn.dataset.mode === nextMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }

      clock.notify(0);
    }

    for (const btn of modeButtons) {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    }

    // 6. 绑定播放/暂停、舞台锁定、手动切列与倍速控制
    /**
     * 刷新播放/暂停按钮指示状态。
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

    marqueeLockBtn.addEventListener('click', () => {
      state.stageLocked = !state.stageLocked;
      syncLockButtonUi();
    });

    /**
     * 手动将舞台切换至上一列或下一列，并自动锁定轮播方便观察。
     *
     * @param {number} colDelta - 列偏移（-1 或 +1）
     * @returns {void}
     */
    function jumpStageColumn(colDelta) {
      const currentCol = Math.round(computeSteppedColumnOffset(state.stageLoopTime)) % TOTAL_COLUMNS;
      const targetCol = MinimalSvgUtils.mod(currentCol + colDelta, TOTAL_COLUMNS);
      state.stageLoopTime = targetCol * STEP_TOTAL_SECONDS + 0.4;
      state.stageLocked = true;
      syncLockButtonUi();
      clock.notify(0);
    }

    prevColBtn.addEventListener('click', () => jumpStageColumn(-1));
    nextColBtn.addEventListener('click', () => jumpStageColumn(1));

    for (const btn of speedButtons) {
      btn.addEventListener('click', () => {
        const speedVal = Number(btn.dataset.speed);
        clock.setSpeed(speedVal);
        for (const item of speedButtons) {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        }
      });
    }

    // 7. 绑定弹窗控制与独立代码复制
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
      const htmlCode = MinimalSnippetBuilder.buildStandaloneHtml(def);
      try {
        await navigator.clipboard.writeText(htmlCode);
      } catch (_err) {
        // 兼容 file:// 协议下剪贴板权限受限环境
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

    // 8. 绑定全局键盘快捷键（Space 播放/暂停，Esc 关闭弹窗，左右键切换）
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

    // 9. 启动主时钟
    syncPlayButtonUi();
    syncLockButtonUi();
    clock.start();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
}(window));
