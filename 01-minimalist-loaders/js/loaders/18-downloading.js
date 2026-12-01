/**
 * Loader 18 — DOWNLOADING（实时速率仪表盘）
 * 240° 浅灰表盘弧轨配合动态黑色进度弧、同步指向短指针、弧端朱橘圆点以及居中实时 MB/S 数字读数。
 */
(function registerDownloadingLoader(globalScope) {
  'use strict';

  /**
   * 创建 18 DOWNLOADING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const cx = TOKENS.centerX;
    const cy = 59;
    const radius = 23;
    const startAngle = (150 * Math.PI) / 180;
    const sweepTotal = (240 * Math.PI) / 180;
    const endAngle = startAngle + sweepTotal;
    const cycle = 6.2;

    // 1. 构建完整 240° 灰轨、黑色速率进度弧、指针短针、弧端橘点与居中速率读数
    const svg = U.createRootSvg(container, '18 DOWNLOADING Loader');
    U.createEl('path', {
      d: U.describeArc(cx, cy, radius, startAngle, endAngle),
      stroke: TOKENS.track,
      'stroke-width': TOKENS.trackWidth,
      'stroke-linecap': 'round',
    }, svg);

    const activeArc = U.createEl('path', {
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg);

    const needle = U.createEl('line', {
      x1: cx,
      y1: cy,
      x2: cx,
      y2: cy - 15,
      stroke: TOKENS.ink,
      'stroke-width': 2.2,
      'stroke-linecap': 'round',
    }, svg);

    const dot = U.createAccentDot(svg, 3.8);

    const speedValueText = U.createEl('text', {
      x: cx,
      y: cy + 12.5,
      'text-anchor': 'middle',
      fill: '#2C2C27',
      'font-family': '"SF Mono", "JetBrains Mono", ui-monospace, monospace',
      'font-size': '9.4',
      'font-weight': '600',
      'letter-spacing': '-0.02em',
    }, svg);

    const speedUnitText = U.createEl('text', {
      x: cx,
      y: cy + 19.8,
      'text-anchor': 'middle',
      fill: '#9C9C94',
      'font-family': '"SF Mono", "JetBrains Mono", ui-monospace, monospace',
      'font-size': '5.4',
      'font-weight': '500',
      'letter-spacing': '0.08em',
    }, svg);
    speedUnitText.textContent = 'MB/S';

    // 预设贴近真实网络下载带宽波动的关键帧（含 99.8 / 74.9 / 96.0 / 9.6 等经典读数区间）
    const speedKeyframes = [
      { t: 0.00, v: 9.6 },
      { t: 0.22, v: 54.2 },
      { t: 0.40, v: 99.8 },
      { t: 0.58, v: 74.9 },
      { t: 0.74, v: 96.0 },
      { t: 0.90, v: 26.4 },
      { t: 1.00, v: 9.6 },
    ];

    /**
     * 按平滑缓动曲线插值当前实时下载速率（MB/S）。
     *
     * @param {number} u - 归一化周期进度 [0, 1)
     * @returns {number} 实时速率值（0 ~ 100）
     */
    function sampleSpeed(u) {
      for (let i = 0; i < speedKeyframes.length - 1; i += 1) {
        const a = speedKeyframes[i];
        const b = speedKeyframes[i + 1];
        if (u >= a.t && u <= b.t) {
          const local = (u - a.t) / (b.t - a.t);
          return U.lerp(a.v, b.v, U.easeInOutCubic(local));
        }
      }
      return 9.6;
    }

    /**
     * 根据累计时间更新表盘进度弧、指向短针、橘点位置与数字读数。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      // 2. 计算实时带宽与对应的弧度角（叠加微弱网络抖动增强真实仪表感）
      const u = U.mod(elapsed / cycle, 1);
      const jitter = 0.8 * Math.sin(elapsed * 7.3) + 0.4 * Math.cos(elapsed * 13.1);
      const mbps = U.clamp(sampleSpeed(u) + jitter, 2.4, 99.9);
      const ratio = mbps / 100;
      const curAngle = startAngle + sweepTotal * ratio;

      // 3. 同步更新黑色弧段、内缩指向针（避免与下方数字冲突）、弧端橘点与读数文本
      activeArc.setAttribute('d', U.describeArc(cx, cy, radius, startAngle, curAngle));

      const needleInner = 3.2;
      const needleOuter = 15.8;
      U.setAttrs(needle, {
        x1: (cx + needleInner * Math.cos(curAngle)).toFixed(2),
        y1: (cy + needleInner * Math.sin(curAngle)).toFixed(2),
        x2: (cx + needleOuter * Math.cos(curAngle)).toFixed(2),
        y2: (cy + needleOuter * Math.sin(curAngle)).toFixed(2),
      });

      U.setAttrs(dot, {
        cx: (cx + radius * Math.cos(curAngle)).toFixed(2),
        cy: (cy + radius * Math.sin(curAngle)).toFixed(2),
      });

      speedValueText.textContent = mbps.toFixed(1);
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'downloading',
    index: '18',
    label: 'DOWNLOADING',
    titleZh: '速率仪表盘',
    summary: '240° 模拟速率仪表盘同步联动黑色进度弧、短指针、弧端朱橘圆点与居中实时 MB/S 带宽读数。',
    cycleSeconds: 6.2,
    create,
  });
}(window));
