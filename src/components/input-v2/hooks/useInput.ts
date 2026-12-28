/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 *
 * 输入框实例、聚焦和清空行为
 */
import { useEffect, useRef, useState } from 'react'
import useStableFn from '@utils/hooks/useStableFn'
import { useKeyboard } from './useKeyboard'

import type {
  BlurEvent,
  FocusEvent,
  TextInputChangeEvent,
  TextInputInstance,
  TextInputSubmitEditingEvent
} from '@types'
import type { InputEvents } from '../types'

export function useInput({
  autoFocus,
  customClear,
  multiline,
  value,
  defaultValue,
  onChange,
  onChangeText,
  onFocus,
  onBlur,
  onSubmitEditing,
  onScrollIntoViewIfNeeded
}: InputEvents) {
  const inputRef = useRef<TextInputInstance | null>(null)
  const controlled = value !== undefined
  const [hasText, setHasText] = useState(!!defaultValue)
  const prevDefaultValue = useRef(defaultValue)
  const [focused, setFocused] = useState(false)
  const { measure, cancel } = useKeyboard(onScrollIntoViewIfNeeded)

  if (defaultValue !== prevDefaultValue.current) {
    prevDefaultValue.current = defaultValue
    setHasText(!!defaultValue)
  }

  /** 补一次延后调用, 兼容部分安卓机型首次焦点或键盘不生效 */
  const callTwice = useStableFn((action: 'focus' | 'blur' | 'clear') => {
    try {
      const method = inputRef.current?.[action]
      if (typeof method === 'function') {
        method.call(inputRef.current)
        setTimeout(() => {
          const latest = inputRef.current?.[action]
          if (typeof latest === 'function') latest.call(inputRef.current)
        }, 0)
      }
    } catch {}
  })

  const focus = useStableFn(() => callTwice('focus'))
  const blur = useStableFn(() => callTwice('blur'))
  const handleFocus = useStableFn((event: FocusEvent) => {
    setFocused(true)
    onFocus?.(event)
    measure(inputRef.current)
  })
  const handleBlur = useStableFn((event: BlurEvent) => {
    cancel()
    setFocused(false)
    onBlur?.(event)
  })
  const handleSubmit = useStableFn((event: TextInputSubmitEditingEvent) => {
    onSubmitEditing?.(event)
    if (!multiline && onSubmitEditing) blur()
  })
  const handleChange = useStableFn((event: TextInputChangeEvent) => {
    setHasText(!!event.nativeEvent.text)
    onChange?.(event)
  })
  const handleClear = useStableFn(() => {
    if (!controlled) callTwice('clear')
    setHasText(false)
    onChange?.({ nativeEvent: { text: '', eventCount: 0, target: 0 } } as TextInputChangeEvent)
    onChangeText?.('')
  })

  useEffect(() => {
    if (!autoFocus) return
    const timer = setTimeout(focus, 120)
    return () => clearTimeout(timer)
  }, [autoFocus, focus])

  return {
    inputRef,
    focus,
    showIcon: customClear && focused && (controlled ? !!value : hasText),
    handleChange: controlled ? onChange : handleChange,
    handleClear,
    handleFocus,
    handleBlur,
    handleSubmit
  }
}
