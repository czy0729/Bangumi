/*
 * @Author: czy0729
 * @Date: 2023-12-15 16:13:44
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 *
 * 条目页面初始化与滚动定位逻辑
 */
import { useEffect, useMemo, useRef } from 'react'
import { findNodeHandle } from 'react-native'
import { useInitStore } from '@stores'
import { feedback } from '@utils'
import { scrollPageTo } from '@utils/dom'
import { t } from '@utils/fetch'
import { usePageLifecycle, useStableFn, useTimerBag } from '@utils/hooks'
import { IOS, WEB } from '@constants'
import { HEADER_HEIGHT } from '@styles'
import { blockCount } from './component/header-component/ds'
import store from './store'
import { TITLE_COMMENT, TITLE_HEAD } from './ds'

import type { NavigationProps, ViewInstance } from '@types'
import type { ListViewScrollMethods } from '@components'
import type { Ctx, PendingScroll } from './types'

/** 条目页面逻辑 */
export function useSubjectPage(props: NavigationProps) {
  const context = useInitStore<Ctx['$']>(props, store)
  const { id, $ } = context
  const { cancelScroll, resumeScroll, ...handlers } = useSubjectScroll($)
  const lifecycle = useMemo(() => {
    let active = false
    return {
      onEnter() {
        active = true
      },
      async onEnterComplete() {
        if (!active) return
        $.startDefer()
        if (!(await $.init(resumeScroll)) || !active) return
        t('条目.查看', { subjectId: $.subjectId, type: $.type })
      },
      onBlur: cancelScroll,
      onLeave() {
        active = false
        cancelScroll()
        $.unmount()
      }
    }
  }, [$, cancelScroll, resumeScroll])
  usePageLifecycle(lifecycle, id)

  return { ...context, ...handlers, cancelScroll }
}

/** 同一时刻只保留最后一次定位 */
function useSubjectScroll($: Ctx['$']) {
  const listRef = useRef<ListViewScrollMethods>(null)
  const anchors = useRef<Record<string, ViewInstance>>({})
  const pending = useRef<PendingScroll>(null)
  const timers = useTimerBag()

  const cancelScroll = useStableFn(() => {
    pending.current = null
    timers.cancel('location')
  })

  useEffect(() => {
    if (!WEB || typeof window === 'undefined') return
    const { document } = window
    document.addEventListener('wheel', cancelScroll, true)
    document.addEventListener('touchmove', cancelScroll, true)
    return () => {
      document.removeEventListener('wheel', cancelScroll, true)
      document.removeEventListener('touchmove', cancelScroll, true)
    }
  }, [cancelScroll])

  const resumeScroll = useStableFn(() => {
    const request = pending.current
    if (!request || request.measuring || !$.state.focused) return
    const { name, component } = request
    const list = listRef.current
    const head = anchors.current[TITLE_HEAD]
    const target = anchors.current[name]
    if (!list || !head || !target) return
    if (name === TITLE_COMMENT) $.ensureComments()

    const valid = () =>
      pending.current === request &&
      $.state.focused &&
      listRef.current === list &&
      anchors.current[TITLE_HEAD] === head &&
      anchors.current[name] === target &&
      (name !== TITLE_COMMENT || $.showComment[1])

    const scroll = (offset: number) => {
      if (!valid() || !Number.isFinite(offset)) return
      cancelScroll()
      try {
        if (WEB) {
          if (!scrollPageTo(offset)) return
        } else {
          if (!list.scrollToOffset) return
          list.scrollToOffset({ offset, animated: true })
        }
        feedback(true)
        t('条目.跳转位置', { subjectId: $.subjectId, component })
      } catch {}
    }

    request.measuring = true
    try {
      if (IOS) {
        head.measure((_x, _y, _w, height) => {
          if (!valid()) return
          target.measure((_x, y) => scroll(y + height - HEADER_HEIGHT))
        })
      } else if (WEB) {
        target.measureLayout(head, (_x, y) => scroll(y + 128))
      } else {
        const container = findNodeHandle(list.getInnerRef?.())
        if (container == null) return
        target.measureLayout(container, (_x, y) => scroll(y - HEADER_HEIGHT))
      }
    } catch {
      cancelScroll()
    }
  })

  const handleForwardRef = useStableFn((ref: ListViewScrollMethods | null) => {
    if (listRef.current && listRef.current !== ref) cancelScroll()
    listRef.current = ref
    if (ref) resumeScroll()
  })

  const handleBlockRef = useStableFn((ref: ViewInstance | null, name: string) => {
    if (ref) {
      anchors.current[name] = ref
      if (name === TITLE_HEAD || pending.current?.name === name) resumeScroll()
    } else {
      delete anchors.current[name]
      if (name === TITLE_HEAD || pending.current?.name === name) cancelScroll()
    }
  })

  const handleScrollTo = useStableFn((component: string) => {
    cancelScroll()
    const name = component.split('(')[0].trim()
    if (name === TITLE_COMMENT && !$.showComment[1]) return
    pending.current = { name, component, measuring: false }
    timers.after(2300, cancelScroll, 'location')
    const count = blockCount(name)
    if (count > $.state.deferredCount) $.setState({ deferredCount: count })
    resumeScroll()
  })

  const handleScrollIntoViewIfNeeded = useStableFn((y: number) => {
    cancelScroll()
    try {
      listRef.current?.scrollToOffset?.({ animated: true, offset: y + $.onScrollY })
    } catch {}
  })

  const handleScrollToTop = useStableFn(() => {
    cancelScroll()
    if (!listRef.current) return
    feedback()
    listRef.current.scrollToOffset?.({ offset: 0, animated: true })
  })

  return {
    cancelScroll,
    resumeScroll,
    handleForwardRef,
    handleBlockRef,
    handleScrollIntoViewIfNeeded,
    handleScrollTo,
    handleScrollToTop
  }
}
