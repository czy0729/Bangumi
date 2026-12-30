/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-17 06:56:46
 */
/** slide 模式定位: 隐藏时从屏外进入, 显示时为 0 */
export function getPosition(
  animationType: 'none' | 'slide-up' | 'slide-down' | 'fade',
  visible: boolean,
  screenHeight: number,
  y: number = 0,
  height: number = screenHeight
): number {
  if (visible || animationType === 'fade' || animationType === 'none') {
    return 0
  }
  return animationType === 'slide-down' ? -(y + height) : Math.max(height, screenHeight - y)
}

export const FADE_PRESETS = {
  classic: {
    initialScale: 1.05,
    enter: { foreground: 500, mask: 500, scale: 500, target: 1 },
    exit: { foreground: 250, mask: 250, scale: 250, target: 1.05 }
  },
  quick: {
    initialScale: 1.035,
    enter: { foreground: 200, mask: 200, scale: 280, target: 1 },
    exit: { foreground: 150, mask: 180, scale: 180, target: 0.975 }
  }
} as const

/** 遮罩/内容透明度 */
export function getOpacity(visible: boolean): number {
  return visible ? 1 : 0
}

/** focus 模式下内容上移距离 */
export function getFocusMargin(windowHeight: number, ratio: number): number {
  return -Math.floor(windowHeight * ratio)
}
