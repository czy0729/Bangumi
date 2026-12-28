/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 拖动仅预览位置和颜色，松开后由受控值决定端点
 */
import { useLayoutEffect, useRef } from 'react'
import useStableFn from '@utils/hooks/useStableFn'
import { dragProgress, dragTarget, gestureAxis } from './utils'

import type { MouseEvent, PointerEvent } from 'react'
import type { useSwitch } from './hooks'
import type { geometry } from './utils'

// 主工程使用 RN 的全局类型，仅声明按钮交互需要的 DOM 能力。
type Button = EventTarget &
  HTMLButtonElement & {
    ownerDocument: {
      defaultView: EventTarget & {
        getComputedStyle: (node: HTMLButtonElement) => { direction: string }
      }
    }
    dataset: Record<string, string>
    style: {
      setProperty: (key: string, value: string) => void
      removeProperty: (key: string) => void
    }
    setPointerCapture: (id: number) => void
    hasPointerCapture: (id: number) => boolean
    releasePointerCapture: (id: number) => void
    getBoundingClientRect?: () => { left: number; right: number; top: number; bottom: number }
  }

export function usePointer(
  { checked, disabled, onChange }: ReturnType<typeof useSwitch>,
  { width, height, travel }: ReturnType<typeof geometry>,
  testID?: string
) {
  const cancel = useRef<() => void>(null)
  const suppressClick = useRef(false)
  const reset = useStableFn(() => cancel.current?.())
  useLayoutEffect(() => reset, [checked, disabled, width, height, testID, reset])

  const onPointerDown = useStableFn((event: PointerEvent<Button>) => {
    if (disabled || event.button !== 0 || !event.isPrimary) return
    reset()
    suppressClick.current = false
    const { pointerId, clientX, clientY } = event
    const button = event.currentTarget
    const view = button.ownerDocument.defaultView
    const capture = { capture: true }
    const rtl = view.getComputedStyle(button).direction === 'rtl'
    let dragging = false
    button.dataset.pressed = 'true'

    function finish(reason: 'tap' | 'drag' | 'cancel') {
      cancel.current = null
      suppressClick.current = reason !== 'tap'
      if (reason === 'cancel') button.style.setProperty('--switch-duration', '120ms')
      else button.style.removeProperty('--switch-duration')
      view.removeEventListener('pointerdown', reset, capture)
      view.removeEventListener('pointermove', update, capture)
      view.removeEventListener('pointerup', update, capture)
      view.removeEventListener('pointercancel', reset, capture)
      view.removeEventListener('blur', reset)
      delete button.dataset.pressed
      delete button.dataset.preview
      button.style.removeProperty('--switch-position')
      if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId)
    }

    function update(native: Event) {
      const point = native as Event & Pick<PointerEvent, 'pointerId' | 'clientX' | 'clientY'>
      if (point.pointerId !== pointerId) return
      if ((view.getComputedStyle(button).direction === 'rtl') !== rtl) return reset()
      const dx = point.clientX - clientX
      const dy = point.clientY - clientY
      const released = native.type === 'pointerup'
      if (!dragging) {
        const axis = gestureAxis(dx, dy)
        if (axis === 'vertical') return reset()
        if (axis === 'tap') {
          if (released) {
            // 指针在热区外抬起时浏览器不会派发按钮 click
            const rect = button.getBoundingClientRect?.()
            const outside =
              !!rect &&
              (point.clientX < rect.left ||
                point.clientX > rect.right ||
                point.clientY < rect.top ||
                point.clientY > rect.bottom)
            finish('tap')
            if (outside) onChange(!checked)
          }
          return
        }
        dragging = true
        if (!released) button.setPointerCapture(pointerId)
      }
      const progress = dragProgress(checked, dx, travel, rtl)
      const target = dragTarget(progress, checked)
      if (released) {
        finish(target === checked ? 'cancel' : 'drag')
        onChange(target)
      } else {
        button.style.setProperty('--switch-position', String(progress))
        button.dataset.preview = String(target)
      }
    }

    // 仅在手势期间监听窗口，覆盖捕获前移出按钮和第二指落在按钮外的情况。
    cancel.current = () => finish('cancel')
    view.addEventListener('pointerdown', reset, capture)
    view.addEventListener('pointermove', update, capture)
    view.addEventListener('pointerup', update, capture)
    view.addEventListener('pointercancel', reset, capture)
    view.addEventListener('blur', reset)
  })

  const onClick = useStableFn((event: MouseEvent<HTMLButtonElement>) => {
    // 键盘和辅助技术派发的 click 没有指针点击次数。
    if (event.detail > 0 && suppressClick.current) {
      suppressClick.current = false
      return
    }
    onChange(!checked)
  })

  return { onPointerDown, onLostPointerCapture: reset, onBlur: reset, onClick }
}
