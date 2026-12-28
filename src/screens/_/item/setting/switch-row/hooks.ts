/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 开关行测量与校验错误播报
 */
import { useEffect, useRef } from 'react'
import { AccessibilityInfo, useWindowDimensions } from 'react-native'
import useLayoutSize from '@components/layout/hooks/useLayoutSize'
import { _ } from '@stores'
import { syncS2T } from '@utils/async'
import { IOS } from '@constants'
import { shouldStack } from './utils'

import type { Props } from './types'

export function useSwitchRow({ hdSize, icon, onInfoPress, switchError }: Props) {
  const { fontScale = 1 } = useWindowDimensions()
  const { width, handleLayout } = useLayoutSize()
  const { width: tailWidth, handleLayout: handleTailLayout } = useLayoutSize()
  const fontSize = hdSize + _.fontSizeAdjust + _.device(0, _.padIncrease)

  // iOS 不支持 accessibilityLiveRegion，单独播报新错误。
  const lastError = useRef<string>(undefined)
  useEffect(() => {
    if (IOS && switchError && switchError !== lastError.current) {
      AccessibilityInfo.announceForAccessibility(syncS2T(switchError))
    }
    lastError.current = switchError
  }, [switchError])

  return {
    /** 是否将操作移至末行 */
    stacked: shouldStack(width, tailWidth, fontSize, fontScale, !!icon, !!onInfoPress),

    /** 测量内容区 */
    handleLayout,

    /** 测量开关占位 */
    handleTailLayout
  }
}
