/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 */
import { useEffect } from 'react'
import { logger } from '@utils/dev'
import useStableFn from '@utils/hooks/useStableFn'

import type { Props } from './types'

export function useSwitch({
  checked = false,
  busy = false,
  disabled,
  onChange,
  accessibilityLabel
}: Props) {
  const locked = !!disabled || busy || !onChange
  const request = useStableFn((next: boolean) => {
    if (!locked && next !== checked) onChange(next)
  })

  const missingHandler = !onChange && !disabled && !busy
  useEffect(() => {
    if (!__DEV__) return
    if (missingHandler) logger.warn('Switch', '缺少 onChange，已禁用')
    if (!accessibilityLabel) logger.warn('Switch', '缺少 accessibilityLabel')
  }, [missingHandler, accessibilityLabel])

  return { checked, busy, disabled: locked, onChange: request }
}
