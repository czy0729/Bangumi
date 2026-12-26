/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import { useEffect, useState } from 'react'
import { tinygrailStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { API_TINYGRAIL_CHARTS } from '@constants'
import { getDailyCandles, getMonthStart } from './utils'

import type { GestureResponderEvent, LayoutChangeEvent } from 'react-native'
import type { TinygrailKlineItem } from '@types'
import type { Props } from './types'

export function useKline({ id, visible }: Pick<Props, 'id' | 'visible'>) {
  const [data, setData] = useState<TinygrailKlineItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const retry = useStableFn(() => setAttempt(value => value + 1))

  useEffect(() => {
    if (!visible) return

    let active = true
    setFailed(false)
    setData(null)
    tinygrailStore
      .request<TinygrailKlineItem[]>(
        API_TINYGRAIL_CHARTS(id, `${getMonthStart()}T00:00:00+08:00`),
        true
      )
      .then(result => {
        if (!active) return
        const response = result?.data
        if (response?.State !== 0 || !Array.isArray(response.Value)) {
          setFailed(true)
          return
        }
        setData(getDailyCandles(response.Value))
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [id, visible, attempt])

  return { data, failed, retry }
}

export function useChartTouch(count: number) {
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const onLayout = useStableFn((event: LayoutChangeEvent) => {
    setWidth(Math.floor(event.nativeEvent.layout.width))
  })
  const onMove = useStableFn((event: GestureResponderEvent) => {
    if (!width) return
    const index = Math.floor((event.nativeEvent.locationX / width) * count)
    setActive(Math.max(0, Math.min(index, count - 1)))
  })
  const onLeave = useStableFn(() => setActive(null))
  return { width, active, onLayout, onMove, onLeave }
}
