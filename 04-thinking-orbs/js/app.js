/**
 * 04 Thinking Orbs — 主页面交互控制器。
 * 负责：
 * 1. 挂载 9 款 AI 思考球 3×3 画廊与顶部 64px/24px AI 对话实景双尺寸对照条；
 * 2. 管理点阵/等高线形态、单色/流光配色、暗黑/暖石主题与播放倍速实时联动；
 * 3. 管理居中聚焦弹窗、逐帧步进与单模块零依赖独立 HTML 一键复制。
 */
(function initThinkingOrbsApp(globalScope) {
  'use strict';

  const { OrbUtils, ThinkingOrbsRegistry, OrbSnippetBuilder } = globalScope;

  /**
   * 渲染 9 张独立思考球交互卡片（含大画布主视口与 24px 行内同步小图标）。
   *
   * @param {HTMLElement} gridEl - 3×3 卡片网格容器
   * @param {Array<object>} orbs - 全部已注册的思考球定义
   * @param {function(object): void} onFocusCard - 悬停或选中卡片更新顶部对话条回调
   * @param {function(string): void} onOpenModal - 点击卡片打开聚焦弹窗回调
   * @returns {Array<{ def: object, cardEl: HTMLElement, mainInstance: object, miniInstance: object }>} 卡片实例集合
   */
  function mountOrbsGrid(gridEl, orbs, onFocusCard, onOpenModal) {
    const records = [];
    gridEl.innerHTML = '';

    for (const def of orbs) {
      const cardEl = document.createElement('div');
      cardEl.className = 'orb-card';
      cardEl.dataset.orbId = def.id;
      cardEl.setAttribute('role', 'button');
      cardEl.setAttribute('tabindex', '0');
      cardEl.setAttribute('aria-label', `检视并导出 ${def.index} ${def.label}（${def.titleZh}）`);

      // 1. 卡片标题行
      const head = document.createElement('div');
      head.className = 'orb-card-head';
      head.innerHTML = `
        <span class="orb-card-left">
          <span class="orb-card-index">${def.index}</span>
          <span class="orb-card-label">${def.label}</span>
        </span>
        <span class="orb-card-zh">${def.titleZh}</span>
      `;

      // 2. 主 Canvas 交互画布区
      const stageWrap = document.createElement('div');
      stageWrap.className = 'orb-stage-wrap';

      // 3. 底部 24px 行内小态预览与导出提示
      const footer = document.createElement('div');
      footer.className = 'orb-card-footer';

      const inlineChip = document.createElement('div');
      inlineChip.className = 'orb-inline-chip';

      const miniHost = document.createElement('div');
      miniHost.className = 'orb-mini-host';

      const inlineText = document.createElement('span');
      inlineText.className = 'orb-inline-text';
      inlineText.textContent = def.promptDemo;

      inlineChip.appendChild(miniHost);
      inlineChip.appendChild(inlineText);

      const inspectTag = document.createElement('span');
      inspectTag.className = 'orb-inspect-tag';
      inspectTag.textContent = '导出 →';

      footer.appendChild(inlineChip);
      footer.appendChild(inspectTag);

      cardEl.appendChild(head);
      cardEl.appendChild(stageWrap);
      cardEl.appendChild(footer);

      cardEl.addEventListener('mouseenter', () => onFocusCard(def));
      cardEl.addEventListener('focus', () => onFocusCard(def));
      cardEl.addEventListener('click', () => onOpenModal(def.id));
      cardEl.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpenModal(def.id);
        }
      });

      gridEl.appendChild(cardEl);
      records.push({
        def,
        cardEl,
        mainInstance: def.create(stageWrap, { sizePreset: 'standard' }),
        miniInstance: def.create(miniHost, { sizePreset: 'compact', interactive: false }),
      });
    }

    return records;
  }

  /**
   * 启动主页面控制器并绑定全部交互事件。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 校验 9 款思考球注册完整性
    const allOrbs = ThinkingOrbsRegistry.getAll();
    if (allOrbs.length !== 9) {
      throw new Error(`Thinking Orbs 模块数量异常：期望 9 个，实际已注册 ${allOrbs.length} 个。`);
    }

    // 2. 获取 DOM 节点引用
    const orbsGrid = document.getElementById('orbs-grid');
    const liveAvatarStage = document.getElementById('live-avatar-stage');
    const liveInlineStage = document.getElementById('live-inline-stage');
    const liveVerbBadge = document.getElementById('live-verb-badge');
    const liveTitleZh = document.getElementById('live-title-zh');
    const livePromptText = document.getElementById('live-prompt-text');
    const openActiveBtn = document.getElementById('btn-open-active');

    const variantButtons = Array.from(document.querySelectorAll('[data-variant]'));
    const colorButtons = Array.from(document.querySelectorAll('[data-color-mode]'));
    const themeButtons = Array.from(document.querySelectorAll('[data-theme-opt]'));
    const speedButtons = Array.from(document.querySelectorAll('[data-speed]'));
    const playToggleBtn = document.getElementById('btn-play-toggle');
    const playToggleText = document.getElementById('play-toggle-text');

    const modalBackdrop = document.getElementById('focus-modal');
    const modalStage = document.getElementById('modal-stage');
    const modalInlineStage = document.getElementById('modal-inline-stage');
    const modalPromptDemo = document.getElementById('modal-prompt-demo');
    const modalIndex = document.getElementById('modal-index');
    const modalVerb = document.getElementById('modal-verb');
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

    // 3. 初始化统一时钟与应用状态
    const clock = new ThinkingOrbsRegistry.AnimationClock();
    const state = {
      activeOrbId: allOrbs[1].id, // 默认展示最具代表性的 SEARCHING
      liveAvatarInst: null,
      liveInlineInst: null,
      activeModalIndex: -1,
      modalMainInst: null,
      modalInlineInst: null,
    };

    /**
     * 销毁可回收的 Canvas 实例，防止频繁切换产生监听泄漏。
     *
     * @param {object|null} instance - 待销毁的实例
     * @returns {void}
     */
    function safeDestroy(instance) {
      if (instance && typeof instance.destroy === 'function') {
        instance.destroy();
      }
    }

    /**
     * 切换顶部 AI 对话实景条当前展示的思考球（同步渲染 64px 头像态与 24px 行内态）。
     *
     * @param {object} def - 目标思考球定义
     * @returns {void}
     */
    function setLivePreview(def) {
      if (state.activeOrbId === def.id && state.liveAvatarInst) {
        return;
      }
      state.activeOrbId = def.id;
      safeDestroy(state.liveAvatarInst);
      safeDestroy(state.liveInlineInst);

      liveVerbBadge.textContent = `state="${def.verb}"`;
      liveTitleZh.textContent = `${def.label} · ${def.titleZh}`;
      livePromptText.textContent = def.promptDemo;

      state.liveAvatarInst = def.create(liveAvatarStage, { sizePreset: 'standard' });
      state.liveInlineInst = def.create(liveInlineStage, { sizePreset: 'compact', interactive: false });
      state.liveAvatarInst.render(clock.elapsedSeconds);
      state.liveInlineInst.render(clock.elapsedSeconds);

      for (const rec of gridRecords) {
        rec.cardEl.classList.toggle('is-selected', rec.def.id === def.id);
      }
    }

    /**
     * 打开指定 ID 思考球的居中聚焦检视弹窗。
     *
     * @param {string} orbId - 思考球唯一 ID
     * @returns {void}
     */
    function openModalById(orbId) {
      const idx = allOrbs.findIndex((item) => item.id === orbId);
      if (idx === -1) {
        return;
      }
      state.activeModalIndex = idx;
      const def = allOrbs[idx];
      setLivePreview(def);

      safeDestroy(state.modalMainInst);
      safeDestroy(state.modalInlineInst);

      modalIndex.textContent = def.index;
      modalVerb.textContent = `state="${def.verb}"`;
      modalTitle.textContent = def.label;
      modalTitleZh.textContent = def.titleZh;
      modalSummary.textContent = def.summary;
      modalCycle.textContent = `${def.cycleSeconds.toFixed(2)}s`;
      modalFile.textContent = `js/orbs/${def.index}-${def.verb}.js`;
      modalPromptDemo.textContent = def.promptDemo;

      state.modalMainInst = def.create(modalStage, { sizePreset: 'standard' });
      state.modalInlineInst = def.create(modalInlineStage, { sizePreset: 'compact', interactive: false });
      state.modalMainInst.render(clock.elapsedSeconds);
      state.modalInlineInst.render(clock.elapsedSeconds);
      copyToast.classList.remove('is-visible');

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
    }

    /**
     * 关闭居中聚焦弹窗并释放内部 Canvas 监听。
     *
     * @returns {void}
     */
    function closeModal() {
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      state.activeModalIndex = -1;
      safeDestroy(state.modalMainInst);
      safeDestroy(state.modalInlineInst);
      state.modalMainInst = null;
      state.modalInlineInst = null;
    }

    /**
     * 在弹窗中切换上一个 / 下一个思考球。
     *
     * @param {number} offset - 偏移量（-1 或 +1）
     * @returns {void}
     */
    function switchModal(offset) {
      if (state.activeModalIndex < 0) {
        return;
      }
      const nextIdx = (state.activeModalIndex + offset + allOrbs.length) % allOrbs.length;
      openModalById(allOrbs[nextIdx].id);
    }

    // 4. 挂载 3×3 画廊与初始实景预览并接入统一 rAF 时钟
    const gridRecords = mountOrbsGrid(orbsGrid, allOrbs, setLivePreview, openModalById);
    setLivePreview(allOrbs[1]);

    clock.subscribe((elapsedSeconds) => {
      for (let i = 0; i < gridRecords.length; i += 1) {
        gridRecords[i].mainInstance.render(elapsedSeconds);
        gridRecords[i].miniInstance.render(elapsedSeconds);
      }
      if (state.liveAvatarInst) state.liveAvatarInst.render(elapsedSeconds);
      if (state.liveInlineInst) state.liveInlineInst.render(elapsedSeconds);
      if (state.modalMainInst) state.modalMainInst.render(elapsedSeconds);
      if (state.modalInlineInst) state.modalInlineInst.render(elapsedSeconds);
    });

    // 5. 绑定形态、配色、主题与倍速切换
    /**
     * 批量同步分段按钮组的选中态与 aria-pressed。
     *
     * @param {Array<HTMLButtonElement>} buttons - 按钮集合
     * @param {string} datasetKey - dataset 属性名
     * @param {string} activeValue - 当前激活值
     * @returns {void}
     */
    function syncSegmentGroup(buttons, datasetKey, activeValue) {
      for (const btn of buttons) {
        const active = btn.dataset[datasetKey] === activeValue;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }

    for (const btn of variantButtons) {
      btn.addEventListener('click', () => {
        OrbUtils.setVariant(btn.dataset.variant);
        syncSegmentGroup(variantButtons, 'variant', btn.dataset.variant);
        clock.notify(0);
      });
    }

    for (const btn of colorButtons) {
      btn.addEventListener('click', () => {
        OrbUtils.setColorMode(btn.dataset.colorMode);
        syncSegmentGroup(colorButtons, 'colorMode', btn.dataset.colorMode);
        clock.notify(0);
      });
    }

    for (const btn of themeButtons) {
      btn.addEventListener('click', () => {
        const nextTheme = btn.dataset.themeOpt === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        OrbUtils.setTheme(nextTheme);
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

    // 6. 绑定播放/暂停、逐帧步进、快捷键与单模块独立代码导出
    /**
     * 刷新播放/暂停按钮文案与状态点样式。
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

    openActiveBtn.addEventListener('click', () => openModalById(state.activeOrbId));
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
      const def = allOrbs[state.activeModalIndex];
      const htmlCode = OrbSnippetBuilder.buildStandaloneHtml(def, OrbUtils.getConfig());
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
