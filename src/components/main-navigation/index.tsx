/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { memo, useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { MainNavigationContext, MotionContext } from './context'

import type { PropsWithChildren } from 'react'

export const MainNavigation = memo(function MainNavigation({
  enabled,
  children
}: PropsWithChildren<{ enabled: boolean }>) {
  const [motion, setMotion] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let pending = true
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', reduced => {
      pending = false
      setMotion(!reduced)
    })
    AccessibilityInfo.isReduceMotionEnabled()
      .then(reduced => {
        if (pending) setMotion(!reduced)
      })
      .catch(() => {})
    return () => {
      pending = false
      subscription.remove()
    }
  }, [enabled])

  return (
    <MainNavigationContext.Provider value={enabled}>
      <MotionContext.Provider value={enabled && motion}>{children}</MotionContext.Provider>
    </MainNavigationContext.Provider>
  )
})
