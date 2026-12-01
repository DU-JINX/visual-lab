/**
 * 07 · Aura Clash UI 画廊主控制器。
 * 负责挂载全部 12 款实机 WebGL2 控件、驱动元素/主题/一拍二/音效/玻璃场全局联动、
 * 执行全员连招演示，并以无损移入（零 WebGL 上下文泄漏）方式驱动居中聚焦弹窗与代码导出。
 */
(function initAuraClashApp(globalScope) {
  'use strict';

  /**
   * 卡片操作图标 SVG 常量。
   */
  const ICON_PLAY_SVG =
    '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const ICON_INSPECT_SVG =
    '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';

  /**
   * 应用运行态集中管理对象。
   */
  const appState = {
    category: 'all',
    query: '',
    layout: 'grid',
    activeModalId: null,
    activeCodeTab: 'embed',
    comboRunning: false,
    comboTimers: new Set(),
    controlTimers: new Map(),
    toastTimer: null,
    cardMap: new Map(),
    stageSlotMap: new Map(),
    elementMap: new Map(),
    sayElMap: new Map(),
    elevateTimers: new Map(),
  };

  /**
   * DOM 节点引用集合，在初始化阶段一次性绑定。
   */
  const dom = {};

  /**
   * 获取已挂载的全局 AuraClash 运行时对象。
   *
   * @returns {object|null} 全局 AuraClash 运行时对象
   */
  function getRuntime() {
    return globalScope.AuraClash || null;
  }

  /**
   * 调度可控定时器，并自动注册到连招定时器集合，便于随时中断清理。
   *
   * @param {function(): void} fn - 到期后执行的回调
   * @param {number} delayMs - 延迟毫秒数
   * @returns {number} 浏览器定时器句柄
   */
  function scheduleManagedTimer(fn, delayMs) {
    const id = setTimeout(() => {
      appState.comboTimers.delete(id);
      fn();
    }, delayMs);
    appState.comboTimers.add(id);
    return id;
  }

  /**
   * 清理指定控件未执行完的招式子定时器，避免快速连点导致演示竞态重叠。
   *
   * @param {string} controlId - 控件唯一标识
   * @returns {void}
   */
  function clearControlTimers(controlId) {
    const timers = appState.controlTimers.get(controlId);
    if (!timers) return;
    for (const id of timers) {
      clearTimeout(id);
    }
    timers.clear();
  }

  /**
   * 为指定控件创建受控定时器调度器，并在触发前自动清理该控件旧的未完成子定时任务。
   *
   * @param {object} item - 控件元数据对象
   * @param {HTMLElement} el - 对应自定义元素实例
   * @returns {void}
   */
  function triggerControlSafely(item, el) {
    if (!item || !el) return;
    clearControlTimers(item.id);
    let bucket = appState.controlTimers.get(item.id);
    if (!bucket) {
      bucket = new Set();
      appState.controlTimers.set(item.id, bucket);
    }
    const scheduleForControl = (fn, delayMs) => {
      const id = setTimeout(() => {
        bucket.delete(id);
        fn();
      }, delayMs);
      bucket.add(id);
      return id;
    };
    item.trigger(el, scheduleForControl);
  }

  /**
   * 停止当前所有进行中的连招演示定时任务并复位按钮文案。
   *
   * @returns {void}
   */
  function stopComboDemo() {
    for (const timerId of appState.comboTimers) {
      clearTimeout(timerId);
    }
    appState.comboTimers.clear();
    for (const controlId of appState.controlTimers.keys()) {
      clearControlTimers(controlId);
    }
    appState.comboRunning = false;
    if (dom.btnComboDemo) {
      dom.btnComboDemo.classList.remove('is-running');
      dom.comboDemoText.textContent = '全员连招演示';
    }
  }

  /**
   * 短暂抬高指定控件卡片的堆叠层级，确保火焰、闪电与日漫字效不被相邻卡片遮挡。
   *
   * @param {string} controlId - 控件唯一标识
   * @param {number} durationMs - 保持置顶的毫秒数
   * @returns {void}
   */
  function elevateCardTemporarily(controlId, durationMs) {
    const card = appState.cardMap.get(controlId);
    if (!card) return;
    card.classList.add('is-elevated');
    const prevTimer = appState.elevateTimers.get(controlId);
    if (prevTimer) clearTimeout(prevTimer);
    const nextTimer = setTimeout(() => {
      card.classList.remove('is-elevated');
      appState.elevateTimers.delete(controlId);
    }, durationMs || 1400);
    appState.elevateTimers.set(controlId, nextTimer);
  }

  /**
   * 刷新指定 `<aura-*>` 自定义元素内部的 WebGL2 与 Canvas2D 坐标盒。
   *
   * @param {HTMLElement} controlEl - 自定义控件实例
   * @returns {void}
   */
  function relayoutControl(controlEl) {
    if (!controlEl) return;
    if (Array.isArray(controlEl._auras)) {
      for (let i = 0; i < controlEl._auras.length; i += 1) {
        controlEl._auras[i].visible = true;
      }
    }
    if (typeof controlEl._layout === 'function') {
      controlEl._layout();
      requestAnimationFrame(() => controlEl._layout());
    }
  }

  /**
   * 构建单个控件画廊卡片，并挂载活体 `<aura-* demo>` 元素与交互事件监听。
   *
   * @param {object} item - 控件元数据配置
   * @returns {HTMLElement} 完整构建好的卡片容器
   */
  function buildControlCard(item) {
    // 1. 创建卡片外框，严格保持 overflow: visible
    const card = document.createElement('article');
    card.className = item.extraTopPad ? 'control-card has-extra-top' : 'control-card';
    card.dataset.controlId = item.id;
    card.dataset.category = item.category;

    // 2. 构建顶部标题区与纯图标操作组（重播招式 / 详情与源码导出）
    const head = document.createElement('div');
    head.className = 'card-head';

    const titleBlock = document.createElement('div');
    titleBlock.className = 'card-title-block';
    titleBlock.innerHTML =
      `<div class="card-title-row">` +
      `<span class="card-index">${item.index}</span>` +
      `<h2 class="card-title">${item.name}</h2>` +
      `<span class="card-title-zh">${item.nameZh}</span>` +
      `</div>` +
      `<div class="card-move-tag">${item.moveTag}</div>`;

    const actions = document.createElement('div');
    actions.className = 'card-icon-actions';

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'icon-btn';
    replayBtn.innerHTML = ICON_PLAY_SVG;
    replayBtn.setAttribute('aria-label', `重播 ${item.nameZh} 招式`);
    replayBtn.title = '重播招式特效';
    replayBtn.addEventListener('click', () => {
      const el = appState.elementMap.get(item.id);
      elevateCardTemporarily(item.id, 1800);
      triggerControlSafely(item, el);
    });

    const inspectBtn = document.createElement('button');
    inspectBtn.type = 'button';
    inspectBtn.className = 'icon-btn';
    inspectBtn.innerHTML = ICON_INSPECT_SVG;
    inspectBtn.setAttribute('aria-label', `检视 ${item.nameZh} 详情与导出代码`);
    inspectBtn.title = '聚焦试玩与代码导出';
    inspectBtn.addEventListener('click', () => openFocusModal(item.id));

    actions.append(replayBtn, inspectBtn);
    head.append(titleBlock, actions);

    // 3. 创建控件实机交互舞台并挂载 `<aura-* demo>` 元素
    const stageSlot = document.createElement('div');
    stageSlot.className = 'control-stage';

    const controlEl = document.createElement(item.tag);
    controlEl.setAttribute('demo', '');
    stageSlot.appendChild(controlEl);

    // 用户直接操作控件时自动临时提升卡片层级
    stageSlot.addEventListener('pointerdown', () => elevateCardTemporarily(item.id, 1600));

    // 4. 构建底部实时招式解说行与技术标签
    const foot = document.createElement('div');
    foot.className = 'card-foot';

    const sayEl = document.createElement('p');
    sayEl.className = 'card-live-say';
    sayEl.textContent = item.hintZh;

    const hintRow = document.createElement('div');
    hintRow.className = 'card-hint-row';

    const techList = document.createElement('div');
    techList.className = 'card-tech-list';
    for (const badge of item.techBadges) {
      const span = document.createElement('span');
      span.className = 'tech-badge';
      span.textContent = badge;
      techList.appendChild(span);
    }

    const tagCode = document.createElement('code');
    tagCode.className = 'card-tag-code';
    tagCode.textContent = `<${item.tag}>`;

    hintRow.append(techList, tagCode);
    foot.append(sayEl, hintRow);

    // 5. 监听控件内部解说文案变化并同步到卡片与弹窗
    controlEl.addEventListener('aura-status', (event) => {
      const text = (event && event.detail ? String(event.detail).trim() : '') || item.hintZh;
      sayEl.textContent = text;
      if (appState.activeModalId === item.id && dom.modalLiveStatus) {
        dom.modalLiveStatus.textContent = text;
      }
    });

    card.append(head, stageSlot, foot);

    appState.cardMap.set(item.id, card);
    appState.stageSlotMap.set(item.id, stageSlot);
    appState.elementMap.set(item.id, controlEl);
    appState.sayElMap.set(item.id, sayEl);
    return card;
  }

  /**
   * 按当前分类和关键词过滤画廊中的 12 个控件卡片（使用隐藏类避免销毁重建 WebGL 层）。
   *
   * @returns {void}
   */
  function applyFilters() {
    const controls = globalScope.AuraClashCatalog.CONTROLS;
    const kw = appState.query.trim().toLowerCase();
    let visibleCount = 0;

    for (let i = 0; i < controls.length; i += 1) {
      const item = controls[i];
      const card = appState.cardMap.get(item.id);
      if (!card) continue;

      const matchCategory = appState.category === 'all' || item.category === appState.category;
      const haystack = `${item.index} ${item.name} ${item.nameZh} ${item.moveTag} ${item.keywords} ${item.tag}`.toLowerCase();
      const matchQuery = !kw || haystack.includes(kw);
      const shouldShow = matchCategory && matchQuery;

      card.classList.toggle('is-hidden', !shouldShow);
      if (shouldShow) {
        visibleCount += 1;
        relayoutControl(appState.elementMap.get(item.id));
      }
    }

    dom.visibleCount.textContent = String(visibleCount);
    dom.emptyState.classList.toggle('is-hidden', visibleCount > 0);
    dom.btnSearchClear.classList.toggle('is-hidden', !kw);

    const runtime = getRuntime();
    if (runtime && runtime.glass) {
      runtime.glass.rectsDirty = true;
    }
  }

  /**
   * 将当前居中弹窗中的活体控件无损归还到其原本所属的画廊卡片槽位。
   *
   * @returns {void}
   */
  function restoreModalControlToCard() {
    const prevId = appState.activeModalId;
    if (!prevId) return;
    const controlEl = appState.elementMap.get(prevId);
    const slot = appState.stageSlotMap.get(prevId);
    if (controlEl && slot) {
      slot.innerHTML = '';
      slot.appendChild(controlEl);
      relayoutControl(controlEl);
    }
    dom.modalStageCanvas.innerHTML = '';
  }

  /**
   * 刷新居中弹窗中当前控件的 API 速查列表。
   *
   * @param {object} item - 控件元数据对象
   * @returns {void}
   */
  function renderModalApiList(item) {
    dom.modalApiList.innerHTML = '';

    const groups = [
      { prefix: '属性', rows: item.attributes || [] },
      { prefix: '方法', rows: item.methods || [] },
      { prefix: '事件', rows: item.events || [] },
    ];

    for (const group of groups) {
      for (const row of group.rows) {
        const line = document.createElement('div');
        line.className = 'api-item';
        const defSuffix = row.def ? `（默认：${row.def}）` : '';
        line.innerHTML =
          `<span class="api-code-name">${group.prefix} · ${row.name}</span>` +
          `<span class="api-desc">${row.desc}${defSuffix}</span>`;
        dom.modalApiList.appendChild(line);
      }
    }
  }

  /**
   * 依据当前选中的控件、代码格式标签和全局状态刷新弹窗代码预览区。
   *
   * @returns {void}
   */
  function refreshModalCodePreview() {
    if (!appState.activeModalId) return;
    const item = globalScope.AuraClashCatalog.getById(appState.activeModalId);
    if (!item) return;
    const runtime = getRuntime();
    const state = {
      theme: runtime ? runtime.theme : 'paper',
      motion: runtime ? runtime.motion : 'smooth',
      element: runtime ? runtime.element : 'arcane',
    };
    dom.modalCodePreview.textContent = globalScope.AuraClashSnippetBuilder.buildCodeByTab(
      appState.activeCodeTab,
      item,
      state
    );
  }

  /**
   * 打开居中聚焦弹窗并无损移入指定控件，避免重复初始化 WebGL/RAF 造成资源泄漏。
   *
   * @param {string} controlId - 要聚焦检视的控件唯一标识
   * @returns {void}
   */
  function openFocusModal(controlId) {
    const item = globalScope.AuraClashCatalog.getById(controlId);
    if (!item) return;

    if (appState.comboRunning) {
      stopComboDemo();
    }

    // 1. 若弹窗已打开另一个控件，先无损归还至原卡片
    if (appState.activeModalId && appState.activeModalId !== controlId) {
      restoreModalControlToCard();
    }

    // 2. 更新弹窗头部元数据、说明与 API 速查区
    appState.activeModalId = controlId;
    dom.modalIndex.textContent = item.index;
    dom.modalTitle.textContent = item.name;
    dom.modalTitleZh.textContent = item.nameZh;
    dom.modalTagPill.textContent = `<${item.tag}>`;
    dom.modalSummaryBox.textContent = item.summaryZh;
    const cardSay = appState.sayElMap.get(controlId);
    dom.modalLiveStatus.textContent = (cardSay && cardSay.textContent) || item.hintZh;
    renderModalApiList(item);
    refreshModalCodePreview();

    // 3. 将活体控件临时移入弹窗舞台，并在原卡片槽位显示清晰占位提示
    const controlEl = appState.elementMap.get(controlId);
    const slot = appState.stageSlotMap.get(controlId);
    if (controlEl && slot && controlEl.parentElement !== dom.modalStageCanvas) {
      slot.innerHTML = '<div class="card-stage-placeholder">正在聚焦弹窗中试玩 · 关闭弹窗后自动归位</div>';
      dom.modalStageCanvas.innerHTML = '';
      dom.modalStageCanvas.appendChild(controlEl);
    }

    // 4. 显示居中 Modal 并在过渡完成后再次同步 WebGL2/Canvas2D 几何框
    dom.focusModal.classList.add('is-open');
    dom.focusModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    relayoutControl(controlEl);
    setTimeout(() => relayoutControl(controlEl), 240);
  }

  /**
   * 关闭居中聚焦弹窗并将控件无损归还回画廊卡片。
   *
   * @returns {void}
   */
  function closeFocusModal() {
    if (!appState.activeModalId) return;
    restoreModalControlToCard();
    appState.activeModalId = null;
    dom.focusModal.classList.remove('is-open');
    dom.focusModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    const runtime = getRuntime();
    if (runtime && runtime.glass) {
      runtime.glass.rectsDirty = true;
    }
  }

  /**
   * 在居中弹窗中按步长（-1 或 +1）切换上一个或下一个控件。
   *
   * @param {number} step - 步长（-1 表示上一个，+1 表示下一个）
   * @returns {void}
   */
  function stepModalControl(step) {
    if (!appState.activeModalId) return;
    const controls = globalScope.AuraClashCatalog.CONTROLS;
    const idx = controls.findIndex((c) => c.id === appState.activeModalId);
    if (idx < 0) return;
    const nextIdx = (idx + step + controls.length) % controls.length;
    openFocusModal(controls[nextIdx].id);
  }

  /**
   * 显示居中弹窗底部的轻量操作提示（例如已复制 / 已下载）。
   *
   * @param {string} message - 提示文本
   * @returns {void}
   */
  function showCopyToast(message) {
    dom.copyToast.textContent = message;
    dom.copyToast.classList.add('is-visible');
    if (appState.toastTimer) clearTimeout(appState.toastTimer);
    appState.toastTimer = setTimeout(() => {
      dom.copyToast.classList.remove('is-visible');
    }, 2000);
  }

  /**
   * 按电影分镜节奏依次触发当前可见控件的招牌特效（全员连招演示）。
   *
   * @returns {void}
   */
  function toggleComboDemo() {
    if (appState.comboRunning) {
      stopComboDemo();
      return;
    }

    const controls = globalScope.AuraClashCatalog.CONTROLS.filter((item) => {
      const card = appState.cardMap.get(item.id);
      return card && !card.classList.contains('is-hidden');
    });
    if (controls.length === 0) return;

    // 1. 切换演示按钮状态
    appState.comboRunning = true;
    dom.btnComboDemo.classList.add('is-running');
    dom.comboDemoText.textContent = '停止连招';

    // 2. 按错峰时间轴依次引爆所有可见控件
    const strideMs = 310;
    for (let i = 0; i < controls.length; i += 1) {
      const item = controls[i];
      scheduleManagedTimer(() => {
        const el = appState.elementMap.get(item.id);
        elevateCardTemporarily(item.id, 1800);
        triggerControlSafely(item, el);
      }, i * strideMs);
    }

    // 3. 全部招式触发完毕后恢复按钮状态
    scheduleManagedTimer(() => {
      stopComboDemo();
    }, controls.length * strideMs + 1400);
  }

  /**
   * 将 AuraClash 全局运行态（主题、元素、一拍二、音效、玻璃场）同步到顶部工具栏按钮与根元素属性。
   *
   * @returns {void}
   */
  function syncGlobalControlsUi() {
    const runtime = getRuntime();
    if (!runtime) return;
    const html = document.documentElement;

    // 1. 同步主题状态
    const isDark = runtime.theme === 'dark';
    if (isDark) html.dataset.auraTheme = 'dark';
    else delete html.dataset.auraTheme;
    dom.btnThemeToggle.setAttribute('aria-pressed', String(isDark));
    dom.themeToggleText.textContent = isDark ? '暖纸日间' : '午夜道场';

    // 2. 同步元素属性与主强调色
    html.dataset.auraElement = runtime.element;
    for (const btn of dom.elementButtons) {
      const active = btn.dataset.element === runtime.element;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }

    // 3. 同步一拍二 12fps 帧率状态
    const isTwos = runtime.motion === 'twos';
    if (isTwos) html.dataset.auraMotion = 'twos';
    else delete html.dataset.auraMotion;
    dom.btnMotionToggle.setAttribute('aria-pressed', String(isTwos));
    dom.motionToggleText.textContent = isTwos ? '一拍二：开' : '一拍二';

    // 4. 同步音效开关状态
    const soundOn = !runtime.muted;
    dom.btnSoundToggle.setAttribute('aria-pressed', String(soundOn));
    dom.btnSoundToggle.classList.toggle('is-muted', !soundOn);
    dom.soundToggleText.textContent = soundOn ? '音效：开' : '音效：关';

    // 5. 同步页面底层 WebGL 玻璃折射场状态
    const fieldOn = Boolean(runtime.fieldOn);
    html.classList.toggle('has-glass-field', fieldOn);
    dom.btnFieldToggle.setAttribute('aria-pressed', String(fieldOn));
    dom.fieldToggleText.textContent = fieldOn ? '玻璃场：开' : '玻璃场：关';

    // 6. 若弹窗打开中，同步刷新导出的默认主题/元素代码
    if (appState.activeModalId) {
      refreshModalCodePreview();
    }
  }

  /**
   * 渲染顶部分类筛选胶囊栏。
   *
   * @returns {void}
   */
  function renderCategoryBar() {
    const categories = globalScope.AuraClashCatalog.CATEGORIES;
    dom.categoryBar.innerHTML = '';

    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = cat.id === appState.category ? 'category-pill is-active' : 'category-pill';
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        appState.category = cat.id;
        for (const pill of dom.categoryBar.querySelectorAll('.category-pill')) {
          pill.classList.toggle('is-active', pill.dataset.category === cat.id);
        }
        applyFilters();
      });
      dom.categoryBar.appendChild(btn);
    }
  }

  /**
   * 绑定全部工具栏、筛选框、居中弹窗与键盘快捷键事件。
   *
   * @returns {void}
   */
  function bindInteractions() {
    const runtime = getRuntime();

    // 1. 元素流派三选切换（带全屏玻璃波动特效）
    for (const btn of dom.elementButtons) {
      btn.addEventListener('click', () => {
        if (runtime) runtime.setElement(btn.dataset.element, { wave: true });
      });
    }

    // 2. 主题、一拍二帧率、音效、玻璃场与全员连招演示开关
    dom.btnThemeToggle.addEventListener('click', () => {
      if (runtime) runtime.setTheme(runtime.theme === 'dark' ? 'paper' : 'dark');
    });
    dom.btnMotionToggle.addEventListener('click', () => {
      if (runtime) runtime.setMotion(runtime.motion === 'twos' ? 'smooth' : 'twos');
    });
    dom.btnSoundToggle.addEventListener('click', () => {
      if (runtime) runtime.muted = !runtime.muted;
    });
    dom.btnFieldToggle.addEventListener('click', () => {
      if (!runtime) return;
      runtime.field(!runtime.fieldOn);
      syncGlobalControlsUi();
    });
    dom.btnComboDemo.addEventListener('click', toggleComboDemo);

    // 3. 双列 / 单列宽舞台布局切换
    for (const btn of dom.layoutButtons) {
      btn.addEventListener('click', () => {
        appState.layout = btn.dataset.layout;
        dom.controlsGrid.classList.toggle('is-single', appState.layout === 'single');
        for (const itemBtn of dom.layoutButtons) {
          const active = itemBtn.dataset.layout === appState.layout;
          itemBtn.classList.toggle('is-active', active);
          itemBtn.setAttribute('aria-pressed', String(active));
        }
        for (const el of appState.elementMap.values()) {
          relayoutControl(el);
        }
        if (runtime && runtime.glass) runtime.glass.rectsDirty = true;
      });
    }

    // 4. 实时中英文搜索与一键清空/重置
    dom.searchInput.addEventListener('input', () => {
      appState.query = dom.searchInput.value;
      applyFilters();
    });
    dom.btnSearchClear.addEventListener('click', () => {
      dom.searchInput.value = '';
      appState.query = '';
      applyFilters();
      dom.searchInput.focus();
    });
    dom.btnResetFilter.addEventListener('click', () => {
      appState.category = 'all';
      appState.query = '';
      dom.searchInput.value = '';
      for (const pill of dom.categoryBar.querySelectorAll('.category-pill')) {
        pill.classList.toggle('is-active', pill.dataset.category === 'all');
      }
      applyFilters();
    });

    // 5. 居中弹窗按钮与代码标签事件
    dom.modalClose.addEventListener('click', closeFocusModal);
    dom.focusModal.addEventListener('click', (event) => {
      if (event.target === dom.focusModal) closeFocusModal();
    });
    dom.modalPrev.addEventListener('click', () => stepModalControl(-1));
    dom.modalNext.addEventListener('click', () => stepModalControl(1));
    dom.modalReplay.addEventListener('click', () => {
      if (!appState.activeModalId) return;
      const item = globalScope.AuraClashCatalog.getById(appState.activeModalId);
      const el = appState.elementMap.get(appState.activeModalId);
      if (item && el) triggerControlSafely(item, el);
    });

    for (const tabBtn of dom.codeTabButtons) {
      tabBtn.addEventListener('click', () => {
        appState.activeCodeTab = tabBtn.dataset.codeTab;
        for (const b of dom.codeTabButtons) {
          const active = b.dataset.codeTab === appState.activeCodeTab;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        }
        refreshModalCodePreview();
      });
    }

    dom.modalCopyCode.addEventListener('click', async () => {
      const ok = await globalScope.AuraClashSnippetBuilder.copyText(dom.modalCodePreview.textContent);
      showCopyToast(ok ? '当前代码已复制到剪贴板' : '复制受限，请手动全选代码');
    });

    dom.modalDownloadHtml.addEventListener('click', () => {
      if (!appState.activeModalId) return;
      const item = globalScope.AuraClashCatalog.getById(appState.activeModalId);
      if (!item) return;
      const state = {
        theme: runtime ? runtime.theme : 'paper',
        motion: runtime ? runtime.motion : 'smooth',
        element: runtime ? runtime.element : 'arcane',
      };
      const html = globalScope.AuraClashSnippetBuilder.buildStandaloneHtml(item, state);
      globalScope.AuraClashSnippetBuilder.downloadHtmlFile(`aura-clash-${item.index}-${item.id}.html`, html);
      showCopyToast(`已下载 aura-clash-${item.index}-${item.id}.html`);
    });

    // 6. 全局键盘快捷键（仅在弹窗打开且焦点不在输入框内时生效）
    document.addEventListener('keydown', (event) => {
      if (!appState.activeModalId) return;
      if (event.key === 'Escape') {
        closeFocusModal();
        return;
      }
      const activeEl = document.activeElement;
      const inInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.localName === 'aura-input');
      if (inInput) return;

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepModalControl(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepModalControl(1);
      } else if (event.key === ' ') {
        event.preventDefault();
        const item = globalScope.AuraClashCatalog.getById(appState.activeModalId);
        const el = appState.elementMap.get(appState.activeModalId);
        if (item && el) triggerControlSafely(item, el);
      }
    });
  }

  /**
   * 初始化 DOM 引用、挂载全部 12 款控件并启动 Aura Clash 画廊。
   *
   * @returns {void}
   */
  function bootstrap() {
    // 1. 收集页面关键 DOM 节点
    dom.controlsGrid = document.getElementById('controls-grid');
    dom.categoryBar = document.getElementById('category-bar');
    dom.searchInput = document.getElementById('search-input');
    dom.btnSearchClear = document.getElementById('btn-search-clear');
    dom.btnResetFilter = document.getElementById('btn-reset-filter');
    dom.emptyState = document.getElementById('empty-state');
    dom.visibleCount = document.getElementById('visible-count');
    dom.totalCount = document.getElementById('total-count');
    dom.btnSoundToggle = document.getElementById('btn-sound-toggle');
    dom.soundToggleText = document.getElementById('sound-toggle-text');
    dom.btnComboDemo = document.getElementById('btn-combo-demo');
    dom.comboDemoText = document.getElementById('combo-demo-text');
    dom.btnThemeToggle = document.getElementById('btn-theme-toggle');
    dom.themeToggleText = document.getElementById('theme-toggle-text');
    dom.btnMotionToggle = document.getElementById('btn-motion-toggle');
    dom.motionToggleText = document.getElementById('motion-toggle-text');
    dom.btnFieldToggle = document.getElementById('btn-field-toggle');
    dom.fieldToggleText = document.getElementById('field-toggle-text');
    dom.elementButtons = Array.from(document.querySelectorAll('[data-element]'));
    dom.layoutButtons = Array.from(document.querySelectorAll('[data-layout]'));

    dom.focusModal = document.getElementById('focus-modal');
    dom.modalClose = document.getElementById('modal-close');
    dom.modalIndex = document.getElementById('modal-index');
    dom.modalTitle = document.getElementById('modal-title');
    dom.modalTitleZh = document.getElementById('modal-title-zh');
    dom.modalTagPill = document.getElementById('modal-tag-pill');
    dom.modalStageCanvas = document.getElementById('modal-stage-canvas');
    dom.modalLiveStatus = document.getElementById('modal-live-status');
    dom.modalSummaryBox = document.getElementById('modal-summary-box');
    dom.modalApiList = document.getElementById('modal-api-list');
    dom.modalCodePreview = document.getElementById('modal-code-preview');
    dom.codeTabButtons = Array.from(document.querySelectorAll('[data-code-tab]'));
    dom.modalPrev = document.getElementById('modal-prev');
    dom.modalNext = document.getElementById('modal-next');
    dom.modalReplay = document.getElementById('modal-replay');
    dom.modalCopyCode = document.getElementById('modal-copy-code');
    dom.modalDownloadHtml = document.getElementById('modal-download-html');
    dom.copyToast = document.getElementById('copy-toast');

    // 2. 渲染分类栏与全部 12 款实机控件卡片
    renderCategoryBar();
    const controls = globalScope.AuraClashCatalog.CONTROLS;
    dom.totalCount.textContent = String(controls.length);
    dom.visibleCount.textContent = String(controls.length);

    const frag = document.createDocumentFragment();
    for (let i = 0; i < controls.length; i += 1) {
      frag.appendChild(buildControlCard(controls[i]));
    }
    dom.controlsGrid.appendChild(frag);

    // 3. 启动原版 WebGL 玻璃折射背景场（除非 URL 显式传 ?field=0）并订阅全局状态变化
    const runtime = getRuntime();
    if (runtime) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('field') !== '0') {
        runtime.field(true);
      }
      runtime.on(syncGlobalControlsUi);
      syncGlobalControlsUi();
    }

    // 4. 绑定交互事件并在首帧后做一次布局校准
    bindInteractions();
    requestAnimationFrame(() => {
      for (const el of appState.elementMap.values()) {
        relayoutControl(el);
      }
      if (runtime && runtime.glass) runtime.glass.rectsDirty = true;
    });
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
}(window));
