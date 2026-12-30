/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 数据状态按当前页推导，请求锁和指示器独立管理
 */
import { useLayoutEffect, useRef, useState } from 'react'
import useStableFn from '@utils/hooks/useStableFn'
import useTimerBag from '@utils/hooks/useTimerBag'
import { REFRESH_STATE } from '../../list-view/ds'
import { FOOTER_DELAY_MS, HEADER_TIMEOUT_MS } from '../ds'

import type { RefreshOptions, RequestKind } from '../types'

export function useRefreshState<T>({
  data,
  itemHeightKey,
  onHeaderRefresh,
  onFooterRefresh
}: RefreshOptions<T>) {
  const timers = useTimerBag()
  const pending = useRef<RequestKind | null>(null)
  const sequence = useRef(0)
  const attempted = useRef<string | null>(null)
  const resumeFooter = useRef<(() => void) | null>(null)
  const requestFooter = useStableFn(() => onFooterRefresh?.())
  const [indicator, setIndicator] = useState<RequestKind | null>(null)
  const [failed, setFailed] = useState(false)
  const [generation, setGeneration] = useState(0)
  const { list, pagination, _loaded } = data
  const count = list?.length ?? 0
  const page = pagination?.page ?? 0
  const more = !!_loaded && count > 0 && page < (pagination?.pageTotal ?? 0)
  const cursor = `${page}:${count}`

  useLayoutEffect(() => {
    setIndicator(null)
    setFailed(false)
    return () => {
      sequence.current += 1
      pending.current = null
      attempted.current = null
      timers.clear()
      resumeFooter.current?.()
      resumeFooter.current = null
    }
  }, [itemHeightKey, timers])

  useLayoutEffect(() => {
    if (attempted.current !== cursor || !more) attempted.current = null
  }, [cursor, more])

  const run = useStableFn(async (kind: RequestKind, retry = false) => {
    const header = kind === 'header'
    const request = header ? onHeaderRefresh : onFooterRefresh
    if (!request || pending.current) return
    if (!header) {
      if (retry) {
        if (!failed) return
      } else if (!more || failed || attempted.current === cursor) {
        return
      }
    }

    const id = ++sequence.current
    pending.current = kind
    if (header) {
      setIndicator('header')
      timers.after(HEADER_TIMEOUT_MS, () => setIndicator(null), 'indicator')
    } else {
      attempted.current = cursor
      setFailed(false)
      setIndicator('footer')
    }

    try {
      if (!header && !retry) {
        await new Promise<void>(resolve => {
          resumeFooter.current = resolve
          timers.after(FOOTER_DELAY_MS, resolve)
        })
        if (id !== sequence.current) return
        resumeFooter.current = null
        if (attempted.current !== cursor) return
      }
      const result: unknown = await (header ? request() : requestFooter())
      if (id !== sequence.current) return
      if (result === false) {
        if (!header) setFailed(true)
      } else if (header) {
        attempted.current = null
        setFailed(false)
        setGeneration(value => value + 1)
      }
    } catch {
      if (!header && id === sequence.current) setFailed(true)
    } finally {
      if (id === sequence.current) {
        timers.cancel('indicator')
        pending.current = null
        setIndicator(null)
      }
    }
  })

  const refresh = useStableFn(() => run('header'))
  const loadMore = useStableFn(() => run('footer'))
  const retry = useStableFn(() => run('footer', true))
  const beginDrag = useStableFn(() => {
    if (!pending.current && !failed) attempted.current = null
  })

  const state = !_loaded
    ? REFRESH_STATE.Idle
    : !count
    ? REFRESH_STATE.EmptyData
    : failed
    ? REFRESH_STATE.Failure
    : !more
    ? REFRESH_STATE.NoMoreData
    : indicator === 'footer'
    ? REFRESH_STATE.FooterRefreshing
    : REFRESH_STATE.Idle

  return {
    state,
    refreshing: indicator === 'header',
    generation,
    refresh,
    loadMore,
    retry,
    beginDrag
  }
}
