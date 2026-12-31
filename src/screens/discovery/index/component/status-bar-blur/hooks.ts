/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 仅首屏顶部材质启用时转发滚动位置。
 */
import { useMainNavigation } from '@components/main-navigation/context'
import { systemStore } from '@stores'
import { ANDROID } from '@constants/env'
import { useStatusBarBlurScroll as useBlurScroll } from './hooks.ios'

import type { ScrollHandler, StatusBarBlurScroll } from './types'

export function useStatusBarBlurScroll(onScroll: ScrollHandler): StatusBarBlurScroll {
  const redesigned = useMainNavigation()
  const scroll = useBlurScroll(onScroll)
  return ANDROID && !redesigned && systemStore.blurTopTabs ? scroll : { handleScroll: onScroll }
}
