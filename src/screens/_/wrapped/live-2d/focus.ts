/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:34:15
 *
 * 发现页 Live2D 视线跟随触摸注入脚本
 */

/** 获取 Live2D 视线跟随触摸注入脚本 */
export function getLive2DFocusScript(pageX: number, pageY: number) {
  return `
    (function() {
      const shell = document.getElementById('ukagaka_shell')
      if (!shell || !window.CHII_LIVE_2D_MODEL) return

      const rect = shell.getBoundingClientRect()
      const stageWidth = rect.width
      const stageHeight = rect.height

      const localX = ${pageX} - rect.left
      const localY = ${pageY} - rect.top

      // 原比例映射 -1 ~ 1
      let nx = (localX / stageWidth) * 2 - 1
      let ny = -((localY / stageHeight) * 2 - 1)

      // 限制偏移幅度，避免过度左下角
      const MAX_OFFSET = 0.8  // -0.8 ~ 0.8
      nx = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, nx))
      ny = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, ny))

      const model = window.CHII_LIVE_2D_MODEL
      model.internalModel.focusController.targetX = nx
      model.internalModel.focusController.targetY = ny
    })();
  `
}
