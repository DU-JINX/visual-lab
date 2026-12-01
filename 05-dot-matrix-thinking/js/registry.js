/**
 * 05 Dot-Matrix Thinking — 36 款点阵动效注册中心与统一动画时钟（Registry + Strategy 模式）。
 * 1. 6 个流派文件共注册 36 款独立数学策略 compute(row, col, N, t)，覆盖 6×6 矩阵坐标 R1C1–R6C6；
 * 2. 所有视图（6×6 海报墙 / 36 卡片画廊 / 居中聚焦弹窗）共享单一 rAF 时钟驱动。
 */
(function initDotMatrixRegistry(globalScope) {
  'use strict';

  /** @type {Array<object>} 按编号 01..36 排序的全部点阵定义 */
  const definitions = [];

  /** @type {Map<string, object>} 按唯一 ID 映射的字典 */
  const definitionMap = new Map();

  /**
   * 注册一个独立的 Dot-Matrix Thinking 动效策略。
   *
   * @param {object} def - 点阵定义对象
   * @param {string} def.id - 唯一 ID（如 'dm-radial-ripple'）
   * @param {string} def.index - 两位序号（'01'..'36'）
   * @param {number} def.row - 6×6 矩阵行号（1..6）
   * @param {number} def.col - 6×6 矩阵列号（1..6）
   * @param {string} def.label - 大写英文代号
   * @param {string} def.titleZh - 中文名称
   * @param {'ripples'|'vortex'|'waves'|'geometry'|'orbits'|'fields'} def.category - 算法流派
   * @param {'crimson'|'cyan'|'emerald'|'violet'|'amber'|'magenta'} def.paletteKey - 默认霓虹色系
   * @param {string} def.summary - 算法原理解析
   * @param {number} def.cycleSeconds - 基准周期（秒）
   * @param {function(number, number, number, number): number} def.compute - 单元格能量函数 (row, col, N, t) => [0..1]
   * @returns {void}
   */
  function register(def) {
    if (!def || !def.id || typeof def.compute !== 'function') {
      throw new Error('注册 Dot-Matrix 动效失败：缺少必填字段 id 或 compute 策略函数');
    }
    if (definitionMap.has(def.id)) {
      throw new Error(`重复注册 Dot-Matrix ID: ${def.id}`);
    }
    const enriched = Object.assign({}, def, {
      /**
       * 为任意容器挂载当前点阵策略的 Canvas 2D 渲染实例。
       *
       * @param {HTMLElement} container - 目标挂载容器
       * @param {object} [options] - 可选渲染覆盖配置
       * @returns {{ render: function(number): void, destroy: function(): void }} 动效实例
       */
      create(container, options) {
        return globalScope.DotMatrixUtils.createMatrixRenderer(container, def.compute, def.paletteKey, options);
      },
    });
    definitions.push(enriched);
    definitions.sort((a, b) => Number(a.index) - Number(b.index));
    definitionMap.set(def.id, enriched);
  }

  /**
   * 返回全部已注册的点阵动效定义副本（按 01..36 升序）。
   *
   * @returns {Array<object>} 点阵定义数组
   */
  function getAll() {
    return definitions.slice();
  }

  /**
   * 按唯一 ID 查找点阵动效定义。
   *
   * @param {string} id - 点阵唯一标识
   * @returns {object|undefined} 匹配的点阵定义
   */
  function getById(id) {
    return definitionMap.get(id);
  }

  /**
   * 统一动画时钟调度器。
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
     * 订阅帧更新回调。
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
      if (this.rafId !== null) return;
      this.lastTimestamp = null;
      this.rafId = window.requestAnimationFrame(this.boundTick);
    }

    /**
     * 设置播放状态。
     *
     * @param {boolean} isPlaying - true 播放 / false 暂停
     * @returns {void}
     */
    setPlaying(isPlaying) {
      this.playing = Boolean(isPlaying);
      if (this.playing) this.lastTimestamp = null;
    }

    /**
     * 切换播放与暂停。
     *
     * @returns {boolean} 切换后的播放状态
     */
    togglePlaying() {
      this.setPlaying(!this.playing);
      return this.playing;
    }

    /**
     * 设置播放倍速。
     *
     * @param {number} multiplier - 倍率
     * @returns {void}
     */
    setSpeed(multiplier) {
      if (typeof multiplier !== 'number' || Number.isNaN(multiplier) || multiplier <= 0) return;
      this.speed = multiplier;
    }

    /**
     * 单步偏移时间并强制重绘。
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
     * rAF 主帧调度函数。
     *
     * @param {number} timestamp - 高精度时间戳（毫秒）
     * @returns {void}
     */
    tick(timestamp) {
      if (this.lastTimestamp === null) {
        this.lastTimestamp = timestamp;
      }
      const rawDelta = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;

      if (this.playing && !document.hidden) {
        const scaledDelta = rawDelta * this.speed;
        this.elapsedSeconds += scaledDelta;
        this.notify(scaledDelta);
      }
      this.rafId = window.requestAnimationFrame(this.boundTick);
    }
  }

  globalScope.DotMatrixRegistry = Object.freeze({
    register,
    getAll,
    getById,
    AnimationClock,
  });
}(window));
