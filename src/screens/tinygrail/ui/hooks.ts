/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 *
 * 小圣杯 UI 共享 hooks
 */
import { useEffect, useRef } from 'react'
import { observable } from 'mobx'
import { useStore } from '@stores'
import { useStableFn } from '@utils/hooks'
import { stripCharacterPrefix, toCharacterId } from '@utils/app/tinygrail'
import { t } from '@utils/fetch'
import { EVENT } from '@constants'
import { getOnPress } from './utils'

import type { EventType, Id, Navigation, ScrollViewInstance } from '@types'
import type { LayoutChangeEvent } from 'react-native'

/** 列表条目点击跳转参数 */
type ItemPressProps = {
  /** 角色 Id */
  id?: Id

  /** 角色 monoId */
  monoId?: Id

  /** 项类型, 'auction' / 'valhall' 优先取 monoId */
  type?: string | number

  /** 有值代表是 ICO 项 (结束时间) */
  end?: string

  /** 路由复写目标, 覆盖列表默认的 go */
  go?: string

  /** 点击埋点事件 */
  event?: EventType
}

/** 列表条目点击跳转所用的页面状态 */
type ItemPressCtx = {
  $: {
    state: {
      go: string
    }
  }
  navigation: Navigation
}

/** 横向分区导航滚动定位 */
export function useReveal<T extends string>(current: T) {
  const scroll = useRef<ScrollViewInstance>(null)
  const viewport = useRef(0)
  const centers = useRef(new Map<T, number>())
  const reveal = useStableFn((animated: boolean) => {
    const center = centers.current.get(current)
    if (center == null || !viewport.current) return
    scroll.current?.scrollTo({ x: Math.max(0, center - viewport.current / 2), animated })
  })
  useEffect(() => {
    reveal(true)
  }, [current, reveal])

  /** 记录滚动容器宽度并重新对齐当前项 */
  const onViewportLayout = useStableFn((event: LayoutChangeEvent) => {
    viewport.current = event.nativeEvent.layout.width
    reveal(false)
  })

  /** 记录分区位置，选中当前项时立即对齐 */
  const onItemLayout = useStableFn((section: T, event: LayoutChangeEvent, selected: boolean) => {
    const { x, width } = event.nativeEvent.layout
    centers.current.set(section, x + width / 2)
    if (selected) reveal(false)
  })

  return { scroll, onViewportLayout, onItemLayout }
}

/** 角色条目点击: 按跳转偏好、条目类型与结束时间决定目标页并埋点 */
export function useItemPress(props: ItemPressProps) {
  const { $, navigation } = useStore<ItemPressCtx>()
  const { id, monoId, event = EVENT, type, end, go } = props

  return useStableFn(() => {
    if (!!end) {
      // ICO 不受复写 go 参数影响跳转
      const charaId = toCharacterId(monoId || id)
      t(event.id, {
        to: 'TinygrailICODeal',
        monoId: stripCharacterPrefix(monoId || id),
        ...event.data
      })

      navigation.push('TinygrailICODeal', {
        monoId: `character/${charaId}`
      })
      return
    }

    const target = go || $.state.go
    const idValue = type === 'auction' || type === 'valhall' ? monoId || id : id
    if (target) {
      getOnPress(idValue, target, navigation, event.id, event.data, props)()
      return
    }

    const charaId = toCharacterId(idValue)
    t(event.id, {
      to: 'TinygrailDeal',
      monoId: stripCharacterPrefix(idValue),
      ...event.data
    })

    navigation.push('TinygrailDeal', {
      monoId: `character/${charaId}`
    })
  })
}

const clock = observable({
  now: Date.now()
})

let timer: ReturnType<typeof setInterval> | null = null
let subscribers = 0

function subscribeClock() {
  subscribers += 1
  if (!timer) {
    clock.now = Date.now()
    timer = setInterval(() => {
      clock.now = Date.now()
    }, 1000)
  }
  return () => {
    subscribers -= 1
    if (!subscribers && timer) {
      clearInterval(timer)
      timer = null
    }
  }
}

/** 读取共享的当前时间戳 (毫秒), 挂载期间共享单一秒级计时器 */
export function useNow(enabled: boolean = true) {
  useEffect(() => {
    if (!enabled) return
    return subscribeClock()
  }, [enabled])

  return enabled ? clock.now : Date.now()
}
