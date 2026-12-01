/**
 * 主页面交互控制器。
 * 负责：
 * 1. 初始化双模式视图（1:1 原视频无缝横滚舞台 + 18 宫格总览）；
 * 2. 驱动全局 rAF 时钟、倍速切换、全局播放/暂停、横滚独立锁定；
 * 3. 管理居中聚焦弹窗（放大检视、逐帧微调、前后切换、复制独立代码）。
 */
(function initApp(globalScope) {
  'use strict';

  const { LoaderRegistry, SnippetBuilder } = globalScope;

  /** 原视频 6 列 × 3 行纵向编排，一个完整 6 列循环周期为 16 秒 */
  const MARQUEE_LOOP_SECONDS = 16;
  const ROWS_PER_COLUMN = 3;

  /**
   * 构建单个 Loader 卡片 DOM 并返回挂载点。
   *
   * @param {object} def - Loader 定义对象
   * @param {function(string): void} onSelect - 点击卡片回调
   * @returns {{cardEl: HTMLButtonElement, canvasHost: HTMLDivElement}} 卡片及画布容器
   */
  function createLoaderCard(def, onSelect) {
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
   * 渲染 1:1 原视频无缝横滚舞台（6 列 × 3 行纵向编号，复制两组实现零跳变无限循环）。
   *
   * @param {HTMLElement} trackEl - 横滚轨道容器
   * @param {Array<object>} allLoaders - 18 个 Loader 定义
   * @param {function(string): void} onSelect - 点击卡片回调
   * @returns {{instances: Array<{render: function(number): void}>, measureCycleWidth: function(): number}} 实例集与周期宽度测量函数
   */
  function mountMarqueeView(trackEl, allLoaders, onSelect) {
    // 1. 按原视频列序切分为 6 列，每列 3 行（01-03、04-06 ... 16-18）
    const columns = [];
    for (let i = 0; i < allLoaders.length; i += ROWS_PER_COLUMN) {
      columns.push(allLoaders.slice(i, i + ROWS_PER_COLUMN));
    }

    // 2. 挂载双倍列以实现无缝横向循环，并收集全部动效实例
    const instances = [];
    trackEl.innerHTML = '';

    for (let copyIndex = 0; copyIndex < 2; copyIndex += 1) {
      for (const colLoaders of columns) {
        const colEl = document.createElement('div');
        colEl.className = 'marquee-column';
        for (const def of colLoaders) {
          const { cardEl, canvasHost } = createLoaderCard(def, onSelect);
          colEl.appendChild(cardEl);
          instances.push(def.create(canvasHost));
        }
        trackEl.appendChild(colEl);
      }
    }

    // 3. 动态测量单轮 6 列（含列间距）的精确像素宽度
    const measureCycleWidth = () => {
      const firstCol = trackEl.children[0];
      const secondSetFirstCol = trackEl.children[columns.length];
      if (!firstCol || !secondSetFirstCol) {
        return 1;
      }
      return secondSetFirstCol.offsetLeft - firstCol.offsetLeft;
    };

    return { instances, measureCycleWidth };
  }

  /**
   * 渲染 18 宫格静态总览画廊。
   *
   * @param {HTMLElement} gridEl - 宫格容器
   * @param {Array<object>} allLoaders - 18 个 Loader 定义
   * @param {function(string): void} onSelect - 点击卡片回调
   * @returns {Array<{render: function(number): void}>} 全部 18 个动效实例
   */
  function mountGridView(gridEl, allLoaders, onSelect) {
    const instances = [];
    gridEl.innerHTML = '';

    for (const def of allLoaders) {
      const { cardEl, canvasHost } = createLoaderCard(def, onSelect);
      gridEl.appendChild(cardEl);
      instances.push(def.create(canvasHost));
    }

    return instances;
  }

  /**
   * 应用启动主入口。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 校验全部 18 个 Loader 模块注册完毕
    const allLoaders = LoaderRegistry.getAll();
    if (allLoaders.length === 0) {
      throw new Error('未检测到已注册的 Loader 模块，请检查脚本加载顺序。');
    }

    // 2. 获取页面交互元素引用
    const marqueeSection = document.getElementById('marquee-section');
    const marqueeTrack = document.getElementById('marquee-track');
    const gridSection = document.getElementById('grid-section');
    const gridContainer = document.getElementById('loaders-grid');

    const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
    const speedButtons = Array.from(document.querySelectorAll('[data-speed]'));
    const playToggleBtn = document.getElementById('btn-play-toggle');
    const playToggleText = document.getElementById('play-toggle-text');
    const marqueeLockBtn = document.getElementById('btn-marquee-lock');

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

    // 3. 初始化应用状态与主动画时钟
    const clock = new LoaderRegistry.AnimationClock();
    const state = {
      mode: 'marquee',
      marqueeLocked: false,
      marqueeElapsed: 0,
      activeModalIndex: -1,
      modalInstance: null,
    };

    /**
     * 打开指定 ID 的 Loader 居中聚焦弹窗。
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
      modalCycle.textContent = `${def.cycleSeconds.toFixed(1)}s`;
      modalFile.textContent = `js/loaders/${def.index}-${def.id}.js`;

      state.modalInstance = def.create(modalStage);
      state.modalInstance.render(clock.elapsedSeconds);
      copyToast.classList.remove('is-visible');

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }

    /**
     * 关闭居中聚焦弹窗并释放聚焦实例引用。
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
     * 在弹窗中切换至上一个或下一个 Loader。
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

    // 4. 挂载双模式视图并接入统一时钟订阅（仅渲染当前可见视图，节省 CPU）
    const marqueeView = mountMarqueeView(marqueeTrack, allLoaders, openModalById);
    const gridInstances = mountGridView(gridContainer, allLoaders, openModalById);

    clock.subscribe((elapsedSeconds, deltaSeconds) => {
      if (state.mode === 'marquee') {
        if (!state.marqueeLocked) {
          state.marqueeElapsed = (state.marqueeElapsed + deltaSeconds) % MARQUEE_LOOP_SECONDS;
        }
        const cycleWidth = marqueeView.measureCycleWidth();
        const offsetX = -((state.marqueeElapsed / MARQUEE_LOOP_SECONDS) * cycleWidth);
        marqueeTrack.style.transform = `translate3d(${offsetX.toFixed(2)}px, 0, 0)`;

        for (let i = 0; i < marqueeView.instances.length; i += 1) {
          marqueeView.instances[i].render(elapsedSeconds);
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

    // 5. 绑定视图模式切换事件
    /**
     * 切换展示模式（marquee 或 grid）。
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

    // 6. 绑定播放/暂停、横滚锁定、倍速切换与弹窗控制事件
    /**
     * 刷新播放按钮状态文案与视觉指示点。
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
      state.marqueeLocked = !state.marqueeLocked;
      marqueeLockBtn.classList.toggle('is-muted-active', state.marqueeLocked);
      marqueeLockBtn.textContent = state.marqueeLocked ? '恢复横滚' : '锁定横滚';
    });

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
      clock.step(-0.08);
    });

    modalStepFwdBtn.addEventListener('click', () => {
      clock.setPlaying(false);
      syncPlayButtonUi();
      clock.step(0.08);
    });

    modalCopyBtn.addEventListener('click', async () => {
      if (state.activeModalIndex < 0) {
        return;
      }
      const def = allLoaders[state.activeModalIndex];
      const htmlCode = SnippetBuilder.buildStandaloneHtml(def);
      try {
        await navigator.clipboard.writeText(htmlCode);
      } catch (_err) {
        // 兼容 file:// 协议下剪贴板权限受限场景，使用临时 textarea 降级复制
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

    // 7. 绑定键盘快捷键（Space 播放暂停，Esc 关闭弹窗，左右键切换聚焦卡片）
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

    // 8. 启动统一动画时钟
    syncPlayButtonUi();
    clock.start();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
}(window));
