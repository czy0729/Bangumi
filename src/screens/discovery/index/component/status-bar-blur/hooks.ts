/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 非 iOS 端不创建滚动写入, 滚动回调原样透传
 */
import type { ScrollHandler, StatusBarBlurScroll } from './types'

export function useStatusBarBlurScroll(onScroll: ScrollHandler): StatusBarBlurScroll {
  return { handleScroll: onScroll }
}
