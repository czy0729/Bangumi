/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 开关行自适应布局
 */
import { ACTION_SIZE, ICON_GAP, ICON_WIDTH, TAIL_GAP } from './ds'

/** 容器测量值已扣除边距与子项缩进，分行后仍按横排占位判断 */
export function shouldStack(
  width: number,
  tailWidth: number,
  fontSize: number,
  fontScale: number,
  hasIcon: boolean,
  hasHelp: boolean
) {
  if (fontScale >= 1.5) return true
  if (!width || !tailWidth) return false

  const icon = hasIcon ? ICON_WIDTH + ICON_GAP : 0
  const help = hasHelp ? ACTION_SIZE : 0
  return width - icon - help - TAIL_GAP - tailWidth < 8 * fontSize * fontScale
}
