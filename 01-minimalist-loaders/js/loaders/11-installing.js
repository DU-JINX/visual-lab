/**
 * Loader 11 — INSTALLING（多米诺安装序列）
 * 浅灰 L 型托盘上排列 6 根黑色竖条，左侧橘点轻推触发多米诺骨牌顺次倾倒叠成斜扇，随后利落弹回直立。
 */
(function registerInstallingLoader(globalScope) {
  'use strict';

  /**
   * 创建 11 INSTALLING 动效实例。
   *
   * @param {HTMLElement} container - SVG 挂载容器
   * @returns {{render: function(number): void}} 渲染器对象
   */
  function create(container) {
    const U = window.SvgUtils;
    const { TOKENS } = U;
    const trayY = 70;
    const barBottomY = 68.5;
    const barHeight = 20.5;
    const baseXs = [41.5, 49.0, 56.5, 64.0, 71.5, 79.0];
    const targetAnglesDeg = [81, 74, 65, 54, 41, 22];
    const cycle = 3.2;

    // 1. 绘制浅灰 L 型底座托轨（含右侧止挡竖边）
    const svg = U.createRootSvg(container, '11 INSTALLING Loader');
    U.createEl('path', {
      d: `M 27 ${trayY} L 89 ${trayY} L 89 51`,
      stroke: TOKENS.track,
      'stroke-width': 2.0,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }, svg);

    // 2. 创建 6 根可绕底部支点旋转的黑色竖条与左侧触发橘点
    const barEls = baseXs.map((x) => U.createEl('line', {
      x1: x,
      y1: barBottomY,
      x2: x,
      y2: barBottomY - barHeight,
      stroke: TOKENS.ink,
      'stroke-width': TOKENS.strokeWidth,
      'stroke-linecap': 'round',
    }, svg));

    const dot = U.createAccentDot(svg, 3.6);

    /**
     * 根据累计时间更新多米诺连锁倾倒与回正姿态。
     *
     * @param {number} elapsed - 累计秒数
     * @returns {void}
     */
    function render(elapsed) {
      const u = U.mod(elapsed / cycle, 1);

      // 3. 计算左侧橘点的推进触发动作（轻推第 1 根骨牌后略微退回静止）
      let dotX = 33.2;
      if (u < 0.14) {
        dotX = U.lerp(33.2, 37.8, U.easeInOutCubic(u / 0.14));
      } else if (u < 0.30) {
        dotX = U.lerp(37.8, 34.4, U.easeOutCubic((u - 0.14) / 0.16));
      } else if (u < 0.78) {
        dotX = 34.4;
      } else if (u < 0.92) {
        dotX = U.lerp(34.4, 33.2, U.easeInOutCubic((u - 0.78) / 0.14));
      }

      // 4. 分阶段计算 6 根竖条的倾角：顺次骨牌倾倒 → 斜扇定格 → 弹性复位直立
      for (let i = 0; i < baseXs.length; i += 1) {
        const startFall = 0.13 + i * 0.056;
        const fallDur = 0.21;
        const targetRad = (targetAnglesDeg[i] * Math.PI) / 180;
        let angle = 0;

        if (u >= startFall && u < 0.72) {
          const local = U.clamp((u - startFall) / fallDur, 0, 1);
          angle = targetRad * U.easeOutCubic(U.easeInQuad(local) * 0.45 + local * 0.55);
        } else if (u >= 0.72 && u < 0.90) {
          const resetStart = 0.72 + (baseXs.length - 1 - i) * 0.014;
          const local = U.clamp((u - resetStart) / 0.12, 0, 1);
          angle = targetRad * (1 - U.easeOutBack(local, 0.85));
        }

        const bx = baseXs[i];
        const tipX = bx + barHeight * Math.sin(angle);
        const tipY = barBottomY - barHeight * Math.cos(angle);
        U.setAttrs(barEls[i], {
          x2: tipX.toFixed(2),
          y2: tipY.toFixed(2),
        });
      }

      U.setAttrs(dot, {
        cx: dotX.toFixed(2),
        cy: (trayY - 4.2).toFixed(2),
      });
    }

    return { render };
  }

  globalScope.LoaderRegistry.register({
    id: 'installing',
    index: '11',
    label: 'INSTALLING',
    titleZh: '骨牌安装',
    summary: '左侧朱橘圆点轻推触发 6 根竖条如多米诺骨牌般顺次倾倒叠成斜扇，紧接着带微幅回弹利落复位。',
    cycleSeconds: 3.2,
    create,
  });
}(window));
