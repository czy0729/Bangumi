/*
 * @Author: czy0729
 * @Date: 2026-12-31 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 *
 * 条目页头部滚动进度与 fixed 状态同步
 */
import {
  useAnimatedReaction,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'
import {
  HEADER_TRANSITION_DURATION,
  HEADER_TRANSITION_HEIGHT
} from '@components/header-v2/utils'
import { useStableFn } from '@utils/hooks'
import { scheduleOnRN } from '@utils/worklets'

import type { Ctx } from '../types'

export function useHeaderScroll($: Ctx['$']) {
  const scrollOffset = useSharedValue(0)
  const transitionProgress = useSharedValue(0)
  const syncFixed = useStableFn((fixed: boolean) => {
    if ($.state.fixed !== fixed) $.setState({ fixed })
  })
  useAnimatedReaction(
    () => scrollOffset.value > HEADER_TRANSITION_HEIGHT,
    (next, previous) => {
      if (next === previous) return
      transitionProgress.value = withTiming(next ? 1 : 0, {
        duration: HEADER_TRANSITION_DURATION
      })
      scheduleOnRN(syncFixed, next)
    }
  )
  return { scrollOffset, transitionProgress }
}
