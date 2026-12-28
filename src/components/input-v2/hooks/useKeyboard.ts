/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 *
 * 当前输入框的键盘遮挡测量
 */
import { useEffect, useRef } from 'react'
import { Keyboard } from 'react-native'
import { _ } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'

import type { TextInputInstance } from '@types'
import type { InputEvents } from '../types'

export function useKeyboard(onScroll: InputEvents['onScrollIntoViewIfNeeded']) {
  const onScrollRef = useRef(onScroll)
  const release = useRef<() => void>(undefined)
  const cancel = useStableFn(() => {
    release.current?.()
    release.current = undefined
  })
  useEffect(() => {
    onScrollRef.current = onScroll
  })
  useEffect(() => cancel, [cancel])

  const measure = useStableFn((node: TextInputInstance | null) => {
    cancel()
    if (!node?.measureInWindow || !Keyboard.addListener) return
    let active = true
    const check = (height: number) => {
      node?.measureInWindow((_x, y, _width, inputHeight) => {
        const latest = onScrollRef.current
        if (!active || !latest || (node.isFocused && !node.isFocused())) return
        const delta = y + inputHeight + height - _.window.height
        if (delta > 0) latest(delta + _.md)
      })
    }
    const listener = Keyboard.addListener('keyboardDidShow', event =>
      check(event.endCoordinates.height)
    )
    release.current = () => {
      active = false
      listener.remove()
    }
    const metrics = Keyboard.metrics?.()
    if (metrics) check(metrics.height)
  })

  return { measure, cancel }
}
