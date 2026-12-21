/*
 * @Author: czy0729
 * @Date: 2026-12-21 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 分区布局与页内定位
 */
import { useRef, useState } from 'react'
import { Keyboard } from 'react-native'
import { useStore } from '@stores'
import { formatNumber } from '@utils'
import { useStableFn } from '@utils/hooks'
import { SECTIONS } from '../../ds'

import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native'
import type { ScrollTo } from '@components'
import type { Ctx, Section } from '../../types'
import type { ToolTitle } from './types'

export function useAnchors() {
  const [current, setCurrent] = useState<Section>('总览')
  const scroll = useRef<ScrollTo | null>(null)
  const offsets = useRef<Partial<Record<Section, number>>>({ 总览: 0 })
  const pending = useRef<Section | null>(null)
  const target = useRef<number | null>(null)
  const connect = useStableFn((scrollTo: ScrollTo | null) => {
    scroll.current = scrollTo
  })
  const jump = useStableFn((section: Section) => {
    const y = offsets.current[section]
    if (pending.current !== section || y == null || !scroll.current) return
    pending.current = null
    target.current = y
    scroll.current({ y, animated: true })
  })
  const measure = useStableFn((section: Section, event: LayoutChangeEvent) => {
    offsets.current[section] = event.nativeEvent.layout.y
    if (pending.current === section) requestAnimationFrame(() => jump(section))
  })
  const locate = useStableFn((section: Section, opening: boolean) => {
    Keyboard.dismiss()
    setCurrent(section)
    pending.current = section
    if (!opening) requestAnimationFrame(() => jump(section))
  })
  const onScrollBeginDrag = useStableFn(() => {
    pending.current = null
    target.current = null
  })
  const onMomentumScrollEnd = useStableFn(() => {
    target.current = null
  })
  const onScroll = useStableFn(({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pending.current) return
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent
    const y = Math.max(0, contentOffset.y)
    const end = Math.max(0, contentSize.height - layoutMeasurement.height)
    // 点击定位时跳过沿途分区，末尾区块可能无法滚到顶端。
    if (target.current != null) {
      if (Math.abs(y - Math.min(target.current, end)) < 1) target.current = null
      return
    }
    // 最后一屏内逐步下移判定线，让无法贴顶的短区块也能被选中。
    const last = offsets.current['董事会'] ?? end
    const range = Math.min(end, layoutMeasurement.height / 2)
    const progress = range > 0 ? Math.max(0, 1 - (end - y) / range) : 0
    const marker = y + 24 + Math.max(0, last - end) * progress
    let section: Section = '总览'
    for (const title of SECTIONS) {
      const top = offsets.current[title]
      if (top != null && top <= marker) section = title
    }
    if (section !== current) setCurrent(section)
  })
  return {
    /** 当前选中分区 */
    current,

    /** 绑定滚动容器 */
    connect,

    /** 定位到分区 */
    locate,

    /** 记录分区位置 */
    measure,

    /** 滚动监听 */
    onScroll,

    /** 手动拖动开始 */
    onScrollBeginDrag,

    /** 惯性滚动结束 */
    onMomentumScrollEnd
  }
}

/** 经营板块标题摘要 */
export function useSummary() {
  const { $ } = useStore<Ctx>()
  const summaries: Record<ToolTitle, string> = {
    /** 献祭 */
    献祭: $.state.showSacrifice
      ? ''
      : $.userLogs.amount
      ? `持有 ${formatNumber(Number($.userLogs.amount), 0)} 股`
      : '献祭或出售活股',

    /** 通天塔 */
    通天塔: $.rank ? `第 ${formatNumber($.rank, 0)} 名` : '灌注星之力',

    /** 精炼 */
    精炼: $.state.showRefine
      ? ''
      : $.myTemple.assets
      ? `当前 +${$.myTemple.refine || 0}`
      : '圣殿股息试算',

    /** 道具 */
    道具: '修复与改造圣殿',

    /** 竞拍 */
    竞拍: $.state.showAuction
      ? ''
      : $.valhallChara?.amount
      ? `可拍 ${formatNumber($.valhallChara.amount, 0)} 股`
      : '委托与上周公示',

    /** 固定资产 */
    固定资产: $.state.showTemples && !$.charaTemple.list.length
      ? ''
      : $.charaTemple._loaded
      ? `${$.charaTemple.list.length} 座圣殿`
      : '圣殿列表',

    /** 董事会 */
    董事会: $.state.showUsers && !$.users.list.length
      ? ''
      : $.users._loaded
      ? `${$.users.total || $.users.list.length} 人`
      : '董事会成员'
  }
  return {
    /** 各板块摘要 */
    summaries
  }
}
