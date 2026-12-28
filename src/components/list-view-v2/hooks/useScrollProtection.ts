/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 手势和惯性期间的点击保护
 */
import { useLayoutEffect, useRef } from 'react'
import { uiStore } from '@stores'
import useActive from '@utils/hooks/useActive'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'
import { WEB } from '@constants'
import { SCROLL_IDLE_MS, SCROLL_THRESHOLD } from '../../list-view/ds'
import { SCROLL_RELEASE_MS } from '../ds'

import type { ScrollEvent } from '../../scroll-view/types'
import type { ScrollOptions } from '../types'

function resolveHandler<K extends keyof ScrollOptions>(
  props: ScrollOptions,
  key: K,
  fallback: NonNullable<ScrollOptions[K]>
): NonNullable<ScrollOptions[K]> {
  const user: unknown = props[key]
  return (typeof user === 'function' || user == null ? fallback : user) as NonNullable<
    ScrollOptions[K]
  >
}

export function useScrollProtection(props: ScrollOptions, beginDrag: () => void) {
  const active = useActive()
  const timers = useTimerBag()
  const locked = useRef(false)
  const origin = useRef<number | null>(null)
  const last = useRef(0)
  const axis = props.horizontal ? 'x' : 'y'

  const release = useStableFn(() => {
    timers.clear()
    origin.current = null
    if (!locked.current) return
    locked.current = false
    uiStore.setScrolling(false, locked)
  })
  useLayoutEffect(() => {
    if (!active) release()
    return release
  }, [active, release])

  const checkIdle = useStableFn(() => {
    const remaining = SCROLL_IDLE_MS - (Date.now() - last.current)
    if (remaining > 0) timers.after(remaining, checkIdle, 'idle')
    else release()
  })
  const lock = useStableFn(() => {
    last.current = Date.now()
    if (locked.current) return
    locked.current = true
    uiStore.setScrolling(true, locked)
    timers.after(SCROLL_IDLE_MS, checkIdle, 'idle')
  })
  const onScrollBeginDrag = useStableFn((event: ScrollEvent) => {
    beginDrag()
    timers.cancel('release')
    origin.current = event.nativeEvent.contentOffset[axis]
    if (locked.current) last.current = Date.now()
    if (typeof props.onScrollBeginDrag === 'function') props.onScrollBeginDrag(event)
  })
  const onScroll = useStableFn((event: ScrollEvent) => {
    if (active && (WEB || origin.current !== null)) {
      if (locked.current) last.current = Date.now()
      else if (
        WEB ||
        Math.abs(event.nativeEvent.contentOffset[axis] - origin.current) > SCROLL_THRESHOLD
      ) {
        lock()
      }
    }
    if (typeof props.onScroll === 'function') props.onScroll(event)
  })
  const onScrollEndDrag = useStableFn((event: ScrollEvent) => {
    timers.after(SCROLL_RELEASE_MS, release, 'release')
    if (typeof props.onScrollEndDrag === 'function') props.onScrollEndDrag(event)
  })
  const onMomentumScrollBegin = useStableFn((event: ScrollEvent) => {
    if (active && origin.current !== null) {
      timers.cancel('release')
      lock()
    }
    if (typeof props.onMomentumScrollBegin === 'function') props.onMomentumScrollBegin(event)
  })
  const onMomentumScrollEnd = useStableFn((event: ScrollEvent) => {
    if (locked.current) timers.after(SCROLL_RELEASE_MS, release, 'release')
    if (typeof props.onMomentumScrollEnd === 'function') props.onMomentumScrollEnd(event)
  })

  return {
    onScrollBeginDrag: resolveHandler(props, 'onScrollBeginDrag', onScrollBeginDrag),
    onScroll: resolveHandler(props, 'onScroll', onScroll),
    onScrollEndDrag: resolveHandler(props, 'onScrollEndDrag', onScrollEndDrag),
    onMomentumScrollBegin: resolveHandler(props, 'onMomentumScrollBegin', onMomentumScrollBegin),
    onMomentumScrollEnd: resolveHandler(props, 'onMomentumScrollEnd', onMomentumScrollEnd)
  }
}
