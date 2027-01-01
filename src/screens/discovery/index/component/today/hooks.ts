/*
 * @Author: czy0729
 * @Date: 2026-12-29 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 12:00:00
 *
 * 发现页放送时间轴的滚动定位与当前时间更新
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { t } from '@utils/fetch'
import { useActive, useStableFn, useTimerBag } from '@utils/hooks'
import { getBroadcastDays, getBroadcastNow } from '../../../calendar/utils'
import { getNowIndex, getNowOffset, getTimeline, getTodayOffset, STEP } from './utils'

import type {
  FlatList,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native'
import type { DEFAULT_PROPS } from './ds'
import type { TimelineItem } from './utils'

const MINUTE = 60000

function currentMinute() {
  return Math.floor(Date.now() / MINUTE) * MINUTE
}

export function useTimeline({
  calendar,
  lateNight,
  styles
}: Pick<typeof DEFAULT_PROPS, 'calendar' | 'lateNight' | 'styles'>) {
  const active = useActive()
  const timers = useTimerBag()
  const [now, setNow] = useState(currentMinute)
  const [width, setWidth] = useState(0)
  const [side, setSide] = useState<'left' | 'right' | ''>('')
  const list = useRef<FlatList<TimelineItem>>(null)
  const dragged = useRef(false)
  const position = useRef<number | null>(null)
  const reached = useRef(false)

  useEffect(() => {
    if (!active) return
    function tick() {
      setNow(currentMinute())
      timers.after(MINUTE - (Date.now() % MINUTE), tick, 'minute')
    }
    tick()
    return () => timers.cancel('minute')
  }, [active, timers])

  const { weekday, time } = getBroadcastNow(lateNight, new Date(now))
  const items = useMemo(
    () => getTimeline(getBroadcastDays(calendar, lateNight), weekday),
    [calendar, lateNight, weekday]
  )
  const nowIndex = getNowIndex(items, time)
  const inset = styles.content.paddingHorizontal
  const anchor = inset + nowIndex * STEP
  const offset = getTodayOffset(nowIndex)
  const nowOffset = getNowOffset(nowIndex, items.length, width, inset)
  const followNow = useRef(false)
  const updateSide = useStableFn((x: number) => {
    setSide(anchor < x ? 'left' : anchor > x + width ? 'right' : '')
  })

  const resetDrag = useStableFn(() => {
    dragged.current = false
    position.current = null
  })

  useLayoutEffect(() => {
    followNow.current = false
    resetDrag()
  }, [lateNight, weekday, resetDrag])

  useLayoutEffect(() => {
    if (!items.length || !width) {
      resetDrag()
      setSide('')
      return
    }
    if (dragged.current && position.current !== null) {
      updateSide(position.current)
      return
    }
    const target = followNow.current ? nowOffset : offset
    updateSide(target)
    list.current?.scrollToOffset({ offset: target, animated: false })
  }, [anchor, offset, nowOffset, width, items.length, updateSide, lateNight, weekday, resetDrag])

  const onLayout = useStableFn((event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width
    if (width !== next) resetDrag()
    setWidth(next)
  })
  const onScrollBeginDrag = useStableFn(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      dragged.current = true
      position.current = nativeEvent.contentOffset.x
    }
  )
  const onScroll = useStableFn(({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = nativeEvent.contentOffset.x
    updateSide(x)
    if (!dragged.current) return
    position.current = x
    if (!reached.current && x + width >= nativeEvent.contentSize.width - 1) {
      reached.current = true
      t('发现.滑动到边', { from: 'Today' })
    }
  })
  const onReturn = useStableFn(() => {
    followNow.current = true
    resetDrag()
    list.current?.scrollToOffset({ offset: nowOffset, animated: true })
  })

  return {
    items,
    nowIndex,
    list,
    width,
    side,
    offset,
    onLayout,
    onScroll,
    onScrollBeginDrag,
    onReturn
  }
}
