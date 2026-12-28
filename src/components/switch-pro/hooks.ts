/*
 * @Author: czy0729
 * @Date: 2026-09-03 00:12:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 旧开关事件与异步完成回调适配
 */
import { useLayoutEffect, useRef } from 'react'
import { logger } from '@utils/dev'
import useStableFn from '@utils/hooks/useStableFn'

import type { Props as SwitchProps } from '../switch/types'
import type { Props } from './types'

export function useSwitchPro({
  style,
  value,
  disabled,
  busy,
  accessibilityLabel,
  accessibilityHint,
  testID,
  onSyncPress,
  onAsyncPress
}: Props): SwitchProps {
  const pending = useRef<symbol | null>(null)
  const conflict = !!onSyncPress && !!onAsyncPress
  const mode = onSyncPress ? 'sync' : onAsyncPress ? 'async' : 'readonly'
  useLayoutEffect(() => {
    if (__DEV__ && conflict) logger.warn('SwitchPro', '同时传入两种回调，仅使用 onSyncPress')
    return () => {
      pending.current = null
    }
  }, [value, disabled, busy, testID, conflict, mode])

  const handleChange = useStableFn((next: boolean) => {
    if (onSyncPress) return onSyncPress(next)
    const request = Symbol()
    pending.current = request
    onAsyncPress?.((result, callback) => {
      if (pending.current !== request) return
      pending.current = null
      if (result) callback?.(next)
    })
  })

  return {
    style,
    checked: value,
    disabled,
    busy,
    accessibilityLabel,
    accessibilityHint,
    testID,
    onChange: mode === 'readonly' ? undefined : handleChange
  }
}
