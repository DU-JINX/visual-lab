/**
 * Loader 注册中心与统一动画时钟调度器（采用 Registry + Strategy 模式）。
 * 1. 各独立 Loader 模块通过 register() 注册自身元信息与渲染工厂；
 * 2. 页面内所有实例（横滚舞台双倍列、18宫格、聚焦弹窗）由单一 rAF 主时钟统一驱动。
 */
(function initLoaderRegistry(globalScope) {
  'use strict';

  /** @type {Array<object>} 按编号排序的全部 Loader 定义列表 */
  const definitions = [];

  /** @type {Map<string, object>} 按 id 索引的 Loader 定义映射 */
  const definitionMap = new Map();

  /**
   * 注册一个独立的 Loader 动效模块。
   *
   * @param {object} def - Loader 定义对象
   * @param {string} def.id - 唯一标识（如 'syncing'）
   * @param {string} def.index - 两位序号（如 '01'）
   * @param {string} def.label - 大写英文状态名（如 'SYNCING'）
   * @param {string} def.titleZh - 中文名称
   * @param {string} def.summary - 动效机制简述
   * @param {number} def.cycleSeconds - 单周期时长（秒）
   * @param {function(HTMLElement): {render: function(number): void}} def.create - 实例工厂
   * @returns {void}
   */
  function register(def) {
    if (!def || !def.id || typeof def.create !== 'function') {
      throw new Error('注册 Loader 失败：缺少必填字段 id 或 create 工厂方法');
    }
    if (definitionMap.has(def.id)) {
      throw new Error(`重复注册 Loader ID: ${def.id}`);
    }
    definitions.push(def);
    definitions.sort((a, b) => Number(a.index) - Number(b.index));
    definitionMap.set(def.id, def);
  }

  /**
   * 获取全部已注册的 Loader 定义列表（按 01..18 顺序）。
   *
   * @returns {Array<object>} Loader 定义数组副本
   */
  function getAll() {
    return definitions.slice();
  }

  /**
   * 根据 ID 获取单个 Loader 定义。
   *
   * @param {string} id - Loader 唯一标识
   * @returns {object|undefined} 对应的 Loader 定义
   */
  function getById(id) {
    return definitionMap.get(id);
  }

  /**
   * 统一动画时钟调度器。
   * 负责集中管理 rAF 帧循环、播放/暂停、倍速调节与单步微调。
   */
  class AnimationClock {
    /**
     * 初始化动画时钟状态。
     *
     * @returns {void}
     */
    constructor() {
      this.subscribers = new Set();
      this.elapsedSeconds = 0;
      this.speed = 1;
      this.playing = true;
      this.rafId = null;
      this.lastTimestamp = null;
      this.boundTick = this.tick.bind(this);
    }

    /**
     * 订阅时钟帧更新，返回取消订阅函数。
     *
     * @param {function(number, number): void} callback - 回调函数，接收 (elapsedSeconds, deltaSeconds)
     * @returns {function(): void} 取消订阅函数
     */
    subscribe(callback) {
      this.subscribers.add(callback);
      callback(this.elapsedSeconds, 0);
      return () => {
        this.subscribers.delete(callback);
      };
    }

    /**
     * 启动 rAF 驱动循环。
     *
     * @returns {void}
     */
    start() {
      if (this.rafId !== null) {
        return;
      }
      this.lastTimestamp = null;
      this.rafId = window.requestAnimationFrame(this.boundTick);
    }

    /**
     * 暂停或恢复时钟推进。
     *
     * @param {boolean} isPlaying - true 为播放，false 为暂停
     * @returns {void}
     */
    setPlaying(isPlaying) {
      this.playing = Boolean(isPlaying);
      if (this.playing) {
        this.lastTimestamp = null;
      }
    }

    /**
     * 切换播放/暂停状态并返回最新状态。
     *
     * @returns {boolean} 切换后的播放状态
     */
    togglePlaying() {
      this.setPlaying(!this.playing);
      return this.playing;
    }

    /**
     * 设置全局播放速率倍率。
     *
     * @param {number} multiplier - 倍速（如 0.25、0.5、1、1.5、2）
     * @returns {void}
     */
    setSpeed(multiplier) {
      if (typeof multiplier !== 'number' || Number.isNaN(multiplier) || multiplier <= 0) {
        return;
      }
      this.speed = multiplier;
    }

    /**
     * 手动前进或后退指定秒数（便于暂停状态下逐帧检查动效细节）。
     *
     * @param {number} deltaSeconds - 时间偏移（秒）
     * @returns {void}
     */
    step(deltaSeconds) {
      this.elapsedSeconds = Math.max(0, this.elapsedSeconds + deltaSeconds);
      this.notify(deltaSeconds);
    }

    /**
     * 立即通知所有订阅者按当前时间重绘一帧。
     *
     * @param {number} delta - 本次推进增量（秒）
     * @returns {void}
     */
    notify(delta) {
      for (const callback of this.subscribers) {
        callback(this.elapsedSeconds, delta);
      }
    }

    /**
     * 浏览器 rAF 主循环回调函数。
     *
     * @param {number} timestamp - 浏览器高精度时间戳（毫秒）
     * @returns {void}
     */
    tick(timestamp) {
      // 1. 计算帧间隔并限制最大步长，避免标签页切回时动画瞬移
      if (this.lastTimestamp === null) {
        this.lastTimestamp = timestamp;
      }
      const rawDelta = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;

      // 2. 仅在播放状态下推进全局时间并通知所有活跃实例渲染
      if (this.playing) {
        const scaledDelta = rawDelta * this.speed;
        this.elapsedSeconds += scaledDelta;
        this.notify(scaledDelta);
      }

      // 3. 持续注册下一帧
      this.rafId = window.requestAnimationFrame(this.boundTick);
    }
  }

  globalScope.LoaderRegistry = Object.freeze({
    register,
    getAll,
    getById,
    AnimationClock,
  });
}(window));
