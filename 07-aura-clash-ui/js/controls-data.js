/**
 * 07 · Aura Clash UI 12 款动漫格斗风 Web 交互控件元数据、API 速查与连招触发目录。
 * 原始组件引擎源自 Justin Finkelman 的开源项目 Aura Clash UI（MIT License）。
 */
(function initAuraClashCatalog(globalScope) {
  'use strict';

  /**
   * 控件分类筛选定义列表。
   *
   * @type {Array<{id: string, label: string}>}
   */
  const CATEGORIES = [
    { id: 'all', label: '全部 12 款' },
    { id: 'combat', label: '打击与触发' },
    { id: 'energy', label: '能量与进度' },
    { id: 'stance', label: '姿态与选择' },
    { id: 'forge', label: '演出与工具' },
  ];

  /**
   * 全局 3 种元素主题说明。
   *
   * @type {Record<string, {id: string, name: string, nameZh: string, accent: string}>}
   */
  const ELEMENT_META = {
    arcane: { id: 'arcane', name: 'Arcane', nameZh: '秘紫奥术', accent: '#7B4DFF' },
    thunder: { id: 'thunder', name: 'Thunder', nameZh: '雷鸣电金', accent: '#0EA5E9' },
    solar: { id: 'solar', name: 'Solar', nameZh: '烈焰炽红', accent: '#E8194A' },
  };

  /**
   * 12 款 Aura Clash UI 交互控件完整元数据与招式触发器。
   *
   * @type {Array<object>}
   */
  const CONTROLS = [
    {
      index: '01',
      id: 'button',
      tag: 'aura-button',
      category: 'combat',
      name: 'Button',
      nameZh: '蓄力必杀按钮',
      moveTag: '按住蓄力 · 帧裂爆气',
      hintZh: '长按聚气，松手瞬间引爆两帧黑白冲击与碎块飞溅',
      summaryZh:
        '按住按钮时压力环持续收拢并迸发电弧，松开瞬间触发两帧日漫高反差黑白 Impact Frame、气劲爆发、立体碎块飞溅与「ドゴォン!」字效。',
      techBadges: ['WebGL2 气焰', 'Canvas2D 碎块', '黑白冲击帧'],
      keywords: 'button 按钮 必杀 蓄力 unleash impact',
      exampleHtml: '<aura-button label="Unleash"></aura-button>',
      attributes: [
        { name: 'label', desc: '按钮文字（也可直接写在标签内容中）', def: 'Unleash' },
        { name: 'disabled', desc: '禁用交互状态', def: 'false' },
        { name: 'demo', desc: '显示内置预设演示快捷按钮', def: '关闭' },
      ],
      methods: [
        { name: 'fire(power)', desc: '代码直接释放爆气冲击，power 范围 1.0–1.5' },
        { name: 'disabled', desc: '布尔属性，读写禁用状态' },
      ],
      events: [
        { name: 'click', desc: '松开释放招式时触发，兼容标准按钮点击事件' },
      ],
      /**
       * 触发蓄力必杀按钮的满额冲击波演示。
       *
       * @param {HTMLElement} el - `<aura-button>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (el && typeof el.fire === 'function') {
          el.fire(1.25);
        }
      },
    },
    {
      index: '02',
      id: 'slider',
      tag: 'aura-slider',
      category: 'energy',
      name: 'Slider',
      nameZh: '双束对波滑块',
      moveTag: '光束角力 · 压制破防',
      hintZh: '左右拖拽滑块推动两道能量波角力，推到两端直接击碎对手光束',
      summaryZh:
        '将滑块变成左右两道实时渲染的 WebGL2 能量波对轰：50% 陷入相持僵局，拖动时一方强势压制，推至 0% 或 100% 彻底击溃对手光束。',
      techBadges: ['WebGL2 双波对轰', '电弧火花', '破防冲击'],
      keywords: 'slider 滑块 对波 能量 光束 beam range',
      exampleHtml: '<aura-slider value="50" label="Balance"></aura-slider>',
      attributes: [
        { name: 'value', desc: '初始能量占比（0 到 100）', def: '50' },
        { name: 'label', desc: '无障碍读屏名称', def: 'Beam clash power balance' },
      ],
      methods: [
        { name: 'value', desc: '读写当前数值（0–100），赋值后自动平滑推进' },
        { name: 'set(n)', desc: '与设置 value 相同，驱动能量波压制动画' },
      ],
      events: [
        { name: 'input', desc: '拖拽过程中持续触发，e.detail 为实时数值' },
        { name: 'change', desc: '松手确认数值时触发，e.detail 为最终数值' },
      ],
      /**
       * 触发能量滑块的右压、左反击、回中僵持连段演示。
       *
       * @param {HTMLElement} el - `<aura-slider>` 控件实例
       * @param {function(function(): void, number): void} schedule - 定时器调度回调
       * @returns {void}
       */
      trigger(el, schedule) {
        if (!el || typeof el.set !== 'function') return;
        const run = schedule || ((fn, ms) => setTimeout(fn, ms));
        el.set(86);
        run(() => el.set(16), 460);
        run(() => el.set(50), 940);
      },
    },
    {
      index: '03',
      id: 'meter',
      tag: 'aura-meter',
      category: 'energy',
      name: 'Progress',
      nameZh: '三阶爆气能量槽',
      moveTag: '三段觉醒 · 雷暴满槽',
      hintZh: '点击下方档位或重播按钮，体验 LV.1 → LV.2 → LV.3 MAX 连续爆气',
      summaryZh:
        '三阶段递进充能的必杀技能量条：每跨过 1/3 都会突破升级，LV.2 出现地面裂纹与飘带气焰，LV.3 MAX 彻底引爆全景雷暴与环形冲击波。',
      techBadges: ['WebGL2 烈焰槽', '三阶觉醒', '全景雷暴'],
      keywords: 'progress meter 进度条 能量槽 爆气 必杀 lv3',
      exampleHtml: '<aura-meter value="0" label="Upload"></aura-meter>',
      attributes: [
        { name: 'value', desc: '初始充能进度（0 到 100）', def: '0' },
        { name: 'label', desc: '无障碍读屏名称', def: 'Super meter' },
      ],
      methods: [
        { name: 'value', desc: '读写进度值（0–100），缓动过渡并自动触发跨阶演出' },
        { name: 'set(fraction)', desc: '按 0–1 小数设置能量比例' },
        { name: 'level', desc: '只读属性，返回当前觉醒等级（0–3）' },
        { name: 'replay()', desc: '从 0% 完整重演三段觉醒爆气全过程' },
      ],
      events: [
        { name: 'aura-status', desc: '觉醒阶段文案更新时向外派发状态说明' },
      ],
      /**
       * 从空槽重演完整三阶段爆气演出。
       *
       * @param {HTMLElement} el - `<aura-meter>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (el && typeof el.replay === 'function') {
          el.replay();
        }
      },
    },
    {
      index: '04',
      id: 'checkbox',
      tag: 'aura-checkbox',
      category: 'combat',
      name: 'Checkboxes',
      nameZh: '弹反破盾复选组',
      moveTag: '弹反 · 碎晶 · 三连清场',
      hintZh: '依次勾选三项任务，触发完美弹反、六边形护盾碎晶与 ALL CLEAR 横幅',
      summaryZh:
        '三行会“还手”的复选列表：第一项触发金光完美弹反，第二项击碎六边形晶盾化作飞溅晶屑，第三项凑齐三连斩拉出「ALL CLEAR」通关横幅。',
      techBadges: ['完美弹反', '护盾碎晶', '三连清场横幅'],
      keywords: 'checkbox 复选框 任务 弹反 碎晶 parry guard',
      exampleHtml: '<aura-checkbox items="Lint|Test|Ship"></aura-checkbox>',
      attributes: [
        { name: 'items', desc: '三行选项文案，用竖线 | 分隔', def: 'Deploy to production|Ship v2 release|Shipped live' },
      ],
      methods: [
        { name: 'checked', desc: '读写长度为 3 的布尔数组' },
        { name: 'setRow(i, on)', desc: '勾选或取消指定索引行并播放对应招式' },
        { name: 'demo()', desc: '自动连贯演示三连招清场动画' },
        { name: 'reset()', desc: '重置三行勾选状态' },
      ],
      events: [
        { name: 'change', desc: '勾选变化时触发，e.detail 为 { index, checked }' },
      ],
      /**
       * 触发三连弹反破盾清场演示。
       *
       * @param {HTMLElement} el - `<aura-checkbox>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (el && typeof el.demo === 'function') {
          el.demo();
        } else if (el && typeof el.setRow === 'function') {
          el.setRow(0, true);
        }
      },
    },
    {
      index: '05',
      id: 'toggle',
      tag: 'aura-toggle',
      category: 'stance',
      name: 'Toggle',
      nameZh: '瞬步音爆开关',
      moveTag: '五重残影 · 音爆过载',
      hintZh: '点击开启体验高速瞬步残影与轨道环过载，关闭则化作青烟散去',
      summaryZh:
        '开启瞬间滑块以动漫“瞬步”冲刺，在轨迹上拖出五重残影与风刃，落点炸开音爆气浪并锁定过载环绕光环；关闭时瞬间熄灭吐烟。',
      techBadges: ['五重残影', '音爆气浪', '过载轨道环'],
      keywords: 'toggle switch 开关 瞬步 音爆 残影 turbo',
      exampleHtml: '<aura-toggle label="Turbo"></aura-toggle>',
      attributes: [
        { name: 'label', desc: '开关标题与无障碍名称', def: 'TURBO' },
        { name: 'checked', desc: '是否默认处于开启过载状态', def: 'false' },
      ],
      methods: [
        { name: 'checked', desc: '读写布尔开关状态并触发对应瞬步/熄灭特效' },
        { name: 'set(on)', desc: '与设置 checked 相同' },
      ],
      events: [
        { name: 'change', desc: '切换状态后触发，e.detail 为最新布尔值' },
      ],
      /**
       * 切换瞬步开关状态，若已开启则先复位再重新瞬步开启。
       *
       * @param {HTMLElement} el - `<aura-toggle>` 控件实例
       * @param {function(function(): void, number): void} schedule - 定时器调度回调
       * @returns {void}
       */
      trigger(el, schedule) {
        if (!el || typeof el.set !== 'function') return;
        const run = schedule || ((fn, ms) => setTimeout(fn, ms));
        if (el.checked) {
          el.set(false);
          run(() => el.set(true), 320);
        } else {
          el.set(true);
        }
      },
    },
    {
      index: '06',
      id: 'tabs',
      tag: 'aura-tabs',
      category: 'stance',
      name: 'Tabs',
      nameZh: '剑气切姿选项卡',
      moveTag: '弧光斩击 · 三态流派',
      hintZh: '点击不同表单页签，观察弧形剑气横扫并点燃对应姿态光环',
      summaryZh:
        '切换标签页时从旧页签挥出一道弧形能量斩击飞向新页签，落点按烈焰、雷电、虚空三种姿态点燃专属色系 WebGL 气焰。',
      techBadges: ['弧形剑气', '三态色系气焰', '无缝切换'],
      keywords: 'tabs 选项卡 标签页 剑气 姿态 form stance',
      exampleHtml: '<aura-tabs tabs="Overview|Specs|Reviews" panels="First panel|Second panel|Third panel"></aura-tabs>',
      attributes: [
        { name: 'tabs', desc: '三个选项卡名称，用竖线 | 分隔', def: 'Form 1|Form 2|Form 3' },
        { name: 'panels', desc: '对应下方说明文案，用竖线 | 分隔', def: '三态招式说明' },
      ],
      methods: [
        { name: 'selected', desc: '读写当前选中索引（0–2）' },
        { name: 'select(i)', desc: '挥出剑气并切换至指定索引页签' },
      ],
      events: [
        { name: 'change', desc: '切换完成触发，e.detail 为新页签索引' },
      ],
      /**
       * 轮换切换到下一个选项卡以展示弧形剑气斩击。
       *
       * @param {HTMLElement} el - `<aura-tabs>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (!el || typeof el.select !== 'function') return;
        const current = typeof el.selected === 'number' ? el.selected : 0;
        el.select((current + 1) % 3);
      },
    },
    {
      index: '07',
      id: 'input',
      tag: 'aura-input',
      category: 'energy',
      name: 'Text input',
      nameZh: '连击蓄气输入框',
      moveTag: '浮石聚气 · 敲击连段',
      hintZh: '聚焦输入任意指令看光标火星与 COMBO 连击计数，按 Enter 终结释放',
      summaryZh:
        '聚焦输入框后周边燃起金色气焰并悬浮碎石；每次按键从光标处溅出火星并累计 COMBO 连击数；按下 Enter 瞬间施放「極・発動!!」终结技。',
      techBadges: ['悬空浮石', '光标火星', 'COMBO 终结技'],
      keywords: 'input 输入框 文本 连击 combo command 终结',
      exampleHtml: '<aura-input placeholder="Type a command" label="Command"></aura-input>',
      attributes: [
        { name: 'placeholder', desc: '占位提示文案', def: 'Enter command (press Enter)' },
        { name: 'label', desc: '无障碍名称', def: 'Battle command' },
        { name: 'value', desc: '初始文本内容', def: '空字符串' },
      ],
      methods: [
        { name: 'value', desc: '读写当前输入文本' },
        { name: 'focus()', desc: '聚焦输入框并点亮聚气光环' },
        { name: 'type(text, { finish })', desc: '逐字键入触发连击，finish 为 true 时自动按 Enter 终结' },
      ],
      events: [
        { name: 'input', desc: '输入过程中触发，兼容标准输入事件' },
        { name: 'aura-submit', desc: '按下 Enter 施放终结技时触发，e.detail 为输入文本' },
      ],
      /**
       * 模拟逐字敲入命令并按 Enter 触发连击终结技。
       *
       * @param {HTMLElement} el - `<aura-input>` 控件实例
       * @param {function(function(): void, number): void} schedule - 定时器调度回调
       * @returns {void}
       */
      trigger(el, schedule) {
        if (!el || typeof el.type !== 'function') return;
        const run = schedule || ((fn, ms) => setTimeout(fn, ms));
        const cmd = 'deploy --prod';
        const inputEl = el.shadowRoot && el.shadowRoot.querySelector('input');
        if (!inputEl) {
          el.type(cmd, { finish: true });
          return;
        }
        inputEl.value = '';
        for (let i = 0; i < cmd.length; i += 1) {
          const slice = cmd.slice(0, i + 1);
          run(() => {
            inputEl.value = slice;
            inputEl.dispatchEvent(new Event('input'));
          }, i * 52);
        }
        run(() => {
          inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }, cmd.length * 52 + 120);
      },
    },
    {
      index: '08',
      id: 'radio',
      tag: 'aura-radio',
      category: 'stance',
      name: 'Radio group',
      nameZh: '双弹追踪单选组',
      moveTag: '螺旋追踪 · 属性爆裂',
      hintZh: '点击 Flame / Volt / Gale 任意一项，发射双道追踪光弹旋入爆裂',
      summaryZh:
        '在烈焰、雷电、疾风三项之间点选时，两道追踪气弹螺旋飞向目标单选圆点，命中瞬间绽放该属性配色的半球形打击火花穹顶。',
      techBadges: ['双弹追踪', '螺旋轨迹', '属性穹顶火花'],
      keywords: 'radio 单选 选择器 追踪 光弹 flame volt gale',
      exampleHtml: '<aura-radio value="Volt"></aura-radio>',
      attributes: [
        { name: 'value', desc: '默认选中项：Flame / Volt / Gale', def: 'Volt' },
        { name: 'label', desc: '单选组无障碍名称', def: 'Elemental affinity' },
      ],
      methods: [
        { name: 'value', desc: '读写选中值（Flame / Volt / Gale）' },
        { name: 'pick(name)', desc: '发射追踪光弹并选中对应属性项' },
      ],
      events: [
        { name: 'change', desc: '选项切换后触发，e.detail 为最新选中名称' },
      ],
      /**
       * 循环点选下一个元素选项以发射双道追踪气弹。
       *
       * @param {HTMLElement} el - `<aura-radio>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (!el || typeof el.pick !== 'function') return;
        const choices = ['Flame', 'Volt', 'Gale'];
        const idx = choices.indexOf(el.value);
        el.pick(choices[(idx + 1) % choices.length]);
      },
    },
    {
      index: '09',
      id: 'hold',
      tag: 'aura-hold',
      category: 'combat',
      name: 'Hold to confirm',
      nameZh: '符文坍缩长按确认',
      moveTag: '法阵聚能 · 引力坍缩引爆',
      hintZh: '长按不放直到 100% 引爆符文弹坑；中途松开能量会自动回退消散',
      summaryZh:
        '专为高危不可逆操作设计的长按确认按钮：按住时紫涡与符文法阵逐笔勾勒并向中心引力坍缩，满 100% 彻底引爆弹坑并弹出「完了!」印章。',
      techBadges: ['WebGL2 漩涡', '引力内爆', '符文法阵'],
      keywords: 'hold confirm 长按 确认 符文 法阵 坍缩 引爆 delete',
      exampleHtml: '<aura-hold label="Hold to delete"></aura-hold>',
      attributes: [
        { name: 'label', desc: '按钮文字与无障碍名称', def: 'HOLD TO CONFIRM' },
      ],
      methods: [
        { name: 'progress', desc: '只读属性，当前蓄力进度（0–1）' },
        { name: 'state', desc: '只读属性，当前状态机阶段' },
        { name: 'demo()', desc: '自动演绎蓄力、引力内爆到 100% 引爆全过程' },
        { name: 'reset()', desc: '立即重置回待机态' },
      ],
      events: [
        { name: 'aura-confirm', desc: '长按蓄满 100% 即将引爆前触发确认事件' },
      ],
      /**
       * 触发符文长按确认的自动蓄力引爆演示。
       *
       * @param {HTMLElement} el - `<aura-hold>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (el && typeof el.demo === 'function') {
          el.demo();
        }
      },
    },
    {
      index: '10',
      id: 'toast',
      tag: 'aura-toast',
      category: 'forge',
      name: 'Notification',
      nameZh: '奥义切入通知栏',
      moveTag: '眼神特写切入 · 拔刀斩闭',
      hintZh: '触发通知观看斜向特写切入与烈焰边框，点击关闭一刀斜斩成两半',
      summaryZh:
        '如同格斗游戏超必杀特写般登场的消息通知：背景瞬间压暗，斜向眼神闪光 Cut-in 横扫而过，通知卡带实时燃烧边框落地；关闭时一道斜斩将其一分为二。',
      techBadges: ['特写 Cut-in', '烈焰边框', '斜刀一刀两断'],
      keywords: 'toast notification 通知 弹窗 提示 切入 斩断 cut-in',
      exampleHtml: '<aura-toast heading="Saved"></aura-toast>',
      attributes: [
        { name: 'heading', desc: '通知卡片加粗主标题', def: 'NEW MESSAGE' },
        { name: 'message', desc: '调用 arrive() 无参时的默认正文', def: '内置轮换文案' },
      ],
      methods: [
        { name: 'arrive(text)', desc: '触发特写切入并弹出通知消息' },
        { name: 'dismiss()', desc: '一刀斜斩将当前通知劈成两半关闭' },
        { name: 'open', desc: '只读布尔属性，当前是否显示中' },
      ],
      events: [
        { name: 'aura-dismiss', desc: '通知被斩断关闭时触发' },
      ],
      /**
       * 触发通知的奥义切入演出（若已打开则先斩断再重放）。
       *
       * @param {HTMLElement} el - `<aura-toast>` 控件实例
       * @param {function(function(): void, number): void} schedule - 定时器调度回调
       * @returns {void}
       */
      trigger(el, schedule) {
        if (!el || typeof el.arrive !== 'function') return;
        const run = schedule || ((fn, ms) => setTimeout(fn, ms));
        if (el.open && typeof el.dismiss === 'function') {
          el.dismiss();
          run(() => el.arrive('Build v2.4 deployed cleanly to production.'), 520);
        } else {
          el.arrive('Build v2.4 deployed cleanly to production.');
        }
      },
    },
    {
      index: '11',
      id: 'dropzone',
      tag: 'aura-dropzone',
      category: 'forge',
      name: 'File dropzone',
      nameZh: '五芒锻晶文件投放区',
      moveTag: '五角星阵 · 激光锻晶',
      hintZh: '拖入任意本地文件或拖动内置演示文件块，触发五道激光锁定锻造成晶体',
      summaryZh:
        '将文件上传区做成动漫法阵锻造台：文件悬停时五边形符文在墨焰中逐一点亮；松手投放后五道激光同步锁定、天降能量光柱，将文件锻造成已校验晶体。',
      techBadges: ['WebGL2 五星阵', '五束激光锁敌', '晶体锻造'],
      keywords: 'dropzone upload 文件 上传 拖拽 激光 晶体 法阵 forge',
      exampleHtml: '<aura-dropzone label="Drop your build" accept=".zip"></aura-dropzone>',
      extraTopPad: true,
      attributes: [
        { name: 'label', desc: '投放区主文案', def: 'Drop file to deploy' },
        { name: 'accept', desc: '允许的文件扩展名或 MIME 类型', def: '任意文件' },
        { name: 'multiple', desc: '是否允许多文件同时投放', def: 'false' },
      ],
      methods: [
        { name: 'files', desc: '只读属性，最近一次拖入或选择的 FileList' },
        { name: 'demo()', desc: '自动演绎悬停点阵、激光锁定到锻晶校验全流程' },
        { name: 'reset()', desc: '清空晶体回到待投放状态' },
      ],
      events: [
        { name: 'aura-files', desc: '文件投放或选取完成时触发，e.detail 为 FileList' },
      ],
      /**
       * 触发文件投放区的五星激光锻晶完整演出。
       *
       * @param {HTMLElement} el - `<aura-dropzone>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (el && typeof el.demo === 'function') {
          el.demo();
        }
      },
    },
    {
      index: '12',
      id: 'copy',
      tag: 'aura-copy',
      category: 'forge',
      name: 'Copy button',
      nameZh: '雷霆 Z 斩复制栏',
      moveTag: '接地落雷 · Z 字雷斩',
      hintZh: '悬停 COPY 按钮唤醒底部接地雷环，点击瞬间劈出 Z 字雷霆并写入剪贴板',
      summaryZh:
        '代码命令复制栏与雷系斩击结合：鼠标悬停时电弧向下接地形成雷环蓄势，点击瞬间一道巨型发光 Z 字雷刃斜斩整条命令栏，同时写入剪贴板并点亮 COPIED。',
      techBadges: ['WebGL2 雷霆着色器', '接地雷环', 'Z 字斩复制'],
      keywords: 'copy 复制 命令 闪电 雷霆 z斩 clipboard',
      exampleHtml: '<aura-copy text="gh repo clone finktheartist/aura-clash-ui"></aura-copy>',
      attributes: [
        { name: 'text', desc: '展示并待复制的命令文本（也可写在标签内部）', def: 'gh repo clone finktheartist/aura-clash-ui' },
      ],
      methods: [
        { name: 'text', desc: '读写当前命令栏展示与待复制文本' },
        { name: 'demo()', desc: '自动演示悬停蓄雷、Z 字雷斩与 COPIED 状态' },
        { name: 'reset()', desc: '重置回可复制待机态' },
      ],
      events: [
        { name: 'aura-copy', desc: '复制完成后触发，e.detail 为被复制的文本' },
      ],
      /**
       * 触发复制栏的雷霆蓄势与 Z 字斩演示。
       *
       * @param {HTMLElement} el - `<aura-copy>` 控件实例
       * @returns {void}
       */
      trigger(el) {
        if (el && typeof el.demo === 'function') {
          el.demo();
        }
      },
    },
  ];

  globalScope.AuraClashCatalog = Object.freeze({
    CATEGORIES: Object.freeze(CATEGORIES),
    ELEMENT_META: Object.freeze(ELEMENT_META),
    CONTROLS: Object.freeze(CONTROLS),
    /**
     * 按控件 ID 查找对应元数据配置。
     *
     * @param {string} id - 控件唯一标识（如 button / meter / copy）
     * @returns {object|undefined} 匹配的控件元数据对象
     */
    getById(id) {
      return CONTROLS.find((item) => item.id === id);
    },
  });
}(window));
