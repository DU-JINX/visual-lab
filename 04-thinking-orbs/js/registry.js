/**
 * 04 Thinking Orbs — 9 款 AI 语义思考球注册中心与统一动画时钟调度器（Registry + Strategy 模式）。
 * 1. 各独立思考球模块通过 register() 注册自身元信息与绘制工厂；
 * 2. 所有视图（AI 实景对话舞台、9 卡片画廊、聚焦检视弹窗）共享单一 rAF 时钟驱动。
 */
(function initThinkingOrbsRegistry(globalScope) {
  'use strict';

  /** @type {Array<object>} 按编号 01..09 排序的全部思考球定义 */
  const definitions = [];

  /** @type {Map<string, object>} 按唯一 ID 索引的定义映射表 */
  const definitionMap = new Map();

  /**
   * 注册一个独立的 AI Thinking Orb 模块。
   *
   * @param {object} def - 思考球定义对象
   * @param {string} def.id - 唯一 ID（如 'orb-searching'）
   * @param {string} def.verb - 语义动词标识（如 'searching'）
   * @param {string} def.index - 两位序号（'01'..'09'）
   * @param {string} def.label - 大写英文标题
   * @param {string} def.titleZh - 中文名称
   * @param {string} def.promptDemo - 对话条实景展示文案
   * @param {string} def.summary - 数学与交互设计说明
   * @param {number} def.cycleSeconds - 基准循环周期（秒）
   * @param {function(object, number): void} def.draw - Canvas 2D 帧绘制策略函数
   * @param {function(HTMLElement, object=): {render: function(number): void}} def.create - 容器挂载工厂
   * @returns {void}
   */
  function register(def) {
    if (!def || !def.id || typeof def.create !== 'function' || typeof def.draw !== 'function') {
      throw new Error('注册 Thinking Orb 失败：缺少必填字段 id、draw 或 create');
    }
    if (definitionMap.has(def.id)) {
      throw new Error(`重复注册 Thinking Orb ID: ${def.id}`);
    }
    definitions.push(def);
    definitions.sort((a, b) => Number(a.index) - Number(b.index));
    definitionMap.set(def.id, def);
  }

  /**
   * 获取全部已注册的思考球定义列表副本。
   *
   * @returns {Array<object>} 思考球定义列表
   */
  function getAll() {
    return definitions.slice();
  }

  /**
   * 按唯一 ID 查询思考球定义。
   *
   * @param {string} id - 思考球唯一 ID
   * @returns {object|undefined} 匹配的定义对象
   */
  function getById(id) {
    return definitionMap.get(id);
  }

  /**
   * 统一动画时钟调度器，集中管理 rAF 帧驱动、播放/暂停、倍速与单步检视。
   */
  class AnimationClock {
    /**
     * 初始化动画时钟状态。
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
     * 订阅帧更新回调。
     *
     * @param {function(number, number): void} callback - 接收 (elapsedSeconds, deltaSeconds)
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
     * 启动 rAF 动画循环。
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
     * 设置播放或暂停状态。
     *
     * @param {boolean} isPlaying - 是否处于播放态
     * @returns {void}
     */
    setPlaying(isPlaying) {
      this.playing = Boolean(isPlaying);
      if (this.playing) {
        this.lastTimestamp = null;
      }
    }

    /**
     * 切换播放与暂停状态。
     *
     * @returns {boolean} 切换后的播放状态
     */
    togglePlaying() {
      this.setPlaying(!this.playing);
      return this.playing;
    }

    /**
     * 设置播放速率倍率。
     *
     * @param {number} multiplier - 速率倍率（如 0.5、1、1.5、2）
     * @returns {void}
     */
    setSpeed(multiplier) {
      if (typeof multiplier !== 'number' || Number.isNaN(multiplier) || multiplier <= 0) {
        return;
      }
      this.speed = multiplier;
    }

    /**
     * 单步偏移时间并立即通知重绘。
     *
     * @param {number} deltaSeconds - 步进秒数
     * @returns {void}
     */
    step(deltaSeconds) {
      this.elapsedSeconds = Math.max(0, this.elapsedSeconds + deltaSeconds);
      this.notify(deltaSeconds);
    }

    /**
     * 广播当前累计时间至所有订阅视图。
     *
     * @param {number} [delta=0] - 时间增量
     * @returns {void}
     */
    notify(delta = 0) {
      for (const callback of this.subscribers) {
        callback(this.elapsedSeconds, delta);
      }
    }

    /**
     * rAF 每帧调度回调。
     *
     * @param {number} timestamp - 高精度时间戳（毫秒）
     * @returns {void}
     */
    tick(timestamp) {
      // 1. 计算帧间隔并裁剪上限，避免后台切回时瞬移
      if (this.lastTimestamp === null) {
        this.lastTimestamp = timestamp;
      }
      const rawDelta = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;

      // 2. 播放态递增时间并触发订阅绘制；暂停态下若指针悬停仍允许平滑回弹重绘
      if (this.playing && !document.hidden) {
        const scaledDelta = rawDelta * this.speed;
        this.elapsedSeconds += scaledDelta;
        this.notify(scaledDelta);
      }

      // 3. 请求下一动画帧
      this.rafId = window.requestAnimationFrame(this.boundTick);
    }
  }

  globalScope.ThinkingOrbsRegistry = Object.freeze({
    register,
    getAll,
    getById,
    AnimationClock,
  });
}(window));
