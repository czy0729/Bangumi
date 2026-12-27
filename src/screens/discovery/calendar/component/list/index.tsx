/*
 * @Author: czy0729
 * @Date: 2019-03-22 08:53:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 16:00:00
 *
 * 放送列表（整周平铺 / 单日）
 */
import { useCallback, useLayoutEffect, useRef } from 'react'
import { observer } from 'mobx-react'
import { ListView } from '@components'
import { EmptyGuide } from '@_'
import { _, useStore } from '@stores'
import { keyExtractor } from '@utils'
import useStableFn from '@utils/hooks/useStableFn'
import { DAYS_PER_WEEK } from '../../ds'
import { getBroadcastPage, isEstimatedPage } from '../../utils'
import { renderEstimate, renderItem, renderOtherDay, renderSectionHeader } from './utils'
import { memoStyles } from './styles'

import type { ListViewInstance } from '@components'
import type { Ctx, ListProps, ScrollTarget } from '../../types'

function List({ page, forwardRef, onContentSizeChange }: ListProps) {
  const { $ } = useStore<Ctx>()
  const singleDay = page !== undefined
  const day = singleDay ? page % DAYS_PER_WEEK : 0
  const sections = singleDay ? $.sections.slice(day, day + 1) : $.sections
  const active = !singleDay || page === $.page
  const canNavigate = !singleDay || page === getBroadcastPage($.state.lateNight)

  const listRef = useRef<ListViewInstance>(null)
  const contentReadyRef = useRef(false)
  const pendingScrollRef = useRef<ScrollTarget | null>(null)
  const handleRef = useCallback(
    (ref: ListViewInstance) => {
      listRef.current = ref
      if (!ref) {
        contentReadyRef.current = false
        pendingScrollRef.current = null
      }
      if (canNavigate) forwardRef(ref)
    },
    [canNavigate, forwardRef]
  )
  useLayoutEffect(() => {
    if (!active) return
    const target = singleDay ? $.consumeScrollTarget(page) : null
    if (target) {
      pendingScrollRef.current = contentReadyRef.current ? null : target
      listRef.current?.scrollToOffset?.({ animated: true, offset: target.offset })
      return
    }
    pendingScrollRef.current = null
    listRef.current?.scrollToOffset?.({ animated: false, offset: 0 })
  }, [$, active, page, singleDay])
  const handleContentSizeChange = useStableFn(() => {
    contentReadyRef.current = true
    if (pendingScrollRef.current && listRef.current) {
      listRef.current.scrollToOffset?.({
        animated: true,
        offset: pendingScrollRef.current.offset
      })
      pendingScrollRef.current = null
    }
    if (canNavigate) onContentSizeChange?.()
  })

  if (!sections.some(section => section.data[0].items.length)) {
    const { adapt, tag, origin } = $.state
    const hasFilter = !!(adapt || tag || origin)
    const hint = singleDay ? '左右滑动查看其他日期' : '下拉刷新或稍后再试'
    return (
      <EmptyGuide
        icon='md-inbox'
        title={hasFilter ? '没有符合条件的番剧' : singleDay ? '当天暂无放送' : '暂无放送数据'}
        description={hasFilter ? '调整或清除筛选条件后重试' : hint}
        buttonText={hasFilter ? '清除筛选' : undefined}
        onPress={hasFilter ? $.onClear : undefined}
      />
    )
  }

  const styles = memoStyles()
  const numColumns = $.isList ? undefined : 3

  return (
    <ListView
      key={`${$.state.layout}${numColumns}`}
      ref={handleRef}
      onContentSizeChange={handleContentSizeChange}
      keyExtractor={keyExtractor}
      style={_.mt._sm}
      contentContainerStyle={styles.contentContainerStyle}
      sections={sections}
      numColumns={numColumns}
      ListHeaderComponent={singleDay && isEstimatedPage(page) ? renderEstimate : undefined}
      renderSectionHeader={singleDay ? undefined : renderSectionHeader}
      renderItem={canNavigate ? renderItem : renderOtherDay}
      scrollEventThrottle={16}
      onScroll={$.onScroll}
    />
  )
}

export default observer(List)
