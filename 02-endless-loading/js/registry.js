/**
 * 02 Endless Loading — 54 模块注册中心与统一动画时钟调度器（Registry + Strategy 模式）。
 * 1. 全部 54 个独立 Loader 模块通过 register() 注册自身坐标（R1C1–R9C6）、分类与渲染工厂；
 * 2. 页面内可见视图（1:1 海报矩阵 / 54 卡片画廊 / 聚焦弹窗）共享单一 rAF 时钟驱动。
 */
(function initEndlessRegistry(globalScope) {
  'use strict';

  /** @type {Array<object>} 按编号 01..54 排序的全部 Loader 定义 */
  const definitions = [];

  /** @type {Map<string, object>} 按唯一 id 映射的 Loader 字典 */
  const definitionMap = new Map();

  /**
   * 注册一个独立的 Endless Loader 模块。
   *
   * @param {object} def - Loader 模块定义对象
   * @param {string} def.id - 唯一英文标识（如 'pendulum-se'）
   * @param {string} def.index - 两位序号（'01'..'54'）
   * @param {number} def.row - 所在矩阵行号（1..9）
   * @param {number} def.col - 所在矩阵列号（1..6）
   * @param {string} def.label - 大写英文代号
   * @param {string} def.titleZh - 中文名称
   * @param {'cosmos'|'polyhedra'|'physics'|'waves'|'mandala'} def.category - 动效流派分类
   * @param {string} def.summary - 几何与运动机制说明
   * @param {number} def.cycleSeconds - 基准周期时长（秒）
   * @param {function(HTMLElement): {render: function(number): void}} def.create - 实例创建工厂
   * @returns {void}
   */
  function register(def) {
    if (!def || !def.id || typeof def.create !== 'function') {
      throw new Error('注册 Endless Loader 失败：缺少必填字段 id 或 create 工厂方法');
    }
    if (definitionMap.has(def.id)) {
      throw new Error(`重复注册 Endless Loader ID: ${def.id}`);
    }
    definitions.push(def);
    definitions.sort((a, b) => Number(a.index) - Number(b.index));
    definitionMap.set(def.id, def);
  }

  /**
   * 获取全部已注册的 Loader 定义副本（按 01..54 升序）。
   *
   * @returns {Array<object>} Loader 定义列表
   */
  function getAll() {
    return definitions.slice();
  }

  /**
   * 根据唯一 ID 查询单个 Loader 定义。
   *
   * @param {string} id - Loader 唯一标识
   * @returns {object|undefined} 匹配的 Loader 定义
   */
  function getById(id) {
    return definitionMap.get(id);
  }

  /**
   * 统一动画时钟调度器。
   * 集中管理 requestAnimationFrame 循环、播放/暂停、倍速与单步微调。
   */
  class AnimationClock {
    /**
     * 初始化时钟状态。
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
     * 订阅帧更新回调，返回取消订阅函数。
     *
     * @param {function(number, number): void} callback - 接收 (elapsedSeconds, deltaSeconds)
     * @returns {function(): void} 取消订阅句柄
     */
    subscribe(callback) {
      this.subscribers.add(callback);
      callback(this.elapsedSeconds, 0);
      return () => {
        this.subscribers.delete(callback);
      };
    }

    /**
     * 启动 rAF 帧循环。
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
     * 切换播放/暂停状态。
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
     * @param {number} multiplier - 倍率（如 0.5、1、1.5、2）
     * @returns {void}
     */
    setSpeed(multiplier) {
      if (typeof multiplier !== 'number' || Number.isNaN(multiplier) || multiplier <= 0) {
        return;
      }
      this.speed = multiplier;
    }

    /**
     * 手动单步偏移时间并立即通知重绘（用于暂停态逐帧检视）。
     *
     * @param {number} deltaSeconds - 步进秒数（正为前进，负为回退）
     * @returns {void}
     */
    step(deltaSeconds) {
      this.elapsedSeconds = Math.max(0, this.elapsedSeconds + deltaSeconds);
      this.notify(deltaSeconds);
    }

    /**
     * 强制通知所有订阅者按当前累计时间重绘（如切换深浅主题时立即刷新静态暂停帧）。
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
     * 浏览器 rAF 主循环回调。
     *
     * @param {number} timestamp - 高精度时间戳（毫秒）
     * @returns {void}
     */
    tick(timestamp) {
      // 1. 计算帧间隔并限制上限，防止切回后台标签页时跳帧
      if (this.lastTimestamp === null) {
        this.lastTimestamp = timestamp;
      }
      const rawDelta = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;

      // 2. 播放态下推进累计秒数并广播给所有订阅视图
      if (this.playing) {
        const scaledDelta = rawDelta * this.speed;
        this.elapsedSeconds += scaledDelta;
        this.notify(scaledDelta);
      }

      // 3. 请求下一动画帧
      this.rafId = window.requestAnimationFrame(this.boundTick);
    }
  }

  globalScope.EndlessRegistry = Object.freeze({
    register,
    getAll,
    getById,
    AnimationClock,
  });
}(window));
