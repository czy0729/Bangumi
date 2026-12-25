/*
 * @Author: czy0729
 * @Date: 2019-08-25 19:50:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:55:00
 *
 * 番市首富榜单列表 (单页本地分批)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Loading, Text, Touchable } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { info } from '@utils'
import { useStableFn } from '@utils/hooks'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { RICH_ITEM_ESTIMATE_HEIGHT, RICH_LIST_LIMIT } from '../../ds'
import { formatUpdated, wealthSort } from '../../utils'
import Item from '../item'
import Overview from '../overview'
import Toolbar from '../toolbar'
import { keyExtractor } from './utils'
import { memoStyles } from './styles'

import type { ListViewInstance, ScrollToIndex, ScrollToOffset } from '@components'
import type { TinygrailWealthItem } from '@types'
import type { Ctx } from '../../types'

type Props = {
  id: string
}

type HeaderProps = {
  tabKey: string
  onRules: () => void
}

const ListHeader = observer(function ListHeader({ tabKey, onRules }: HeaderProps) {
  return (
    <>
      <Overview tabKey={tabKey} />
      <Toolbar tabKey={tabKey} onRules={onRules} />
    </>
  )
})

function List({ id }: Props) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const sort = wealthSort(id)
  const wealth = $.wealth(sort)
  const failed = !!$.state.errors[sort]
  const [pendingScroll, setPendingScroll] = useState<{
    userId: string
  } | null>(null)
  const [listLimit, setListLimit] = useState(RICH_LIST_LIMIT)
  const [renderedList, setRenderedList] = useState<TinygrailWealthItem[]>([])
  const handlePage = useStableFn((next: TinygrailWealthItem[]) => {
    setRenderedList(next)
  })
  const scrollToIndexRef = useRef<ScrollToIndex>(null)
  const scrollToOffsetRef = useRef<ScrollToOffset>(null)

  const handleRef = useCallback((ref: ListViewInstance | null) => {
    if (ref?.scrollToIndex) scrollToIndexRef.current = ref.scrollToIndex
    if (ref?.scrollToOffset) scrollToOffsetRef.current = ref.scrollToOffset
  }, [])

  const sourceList = useMemo(() => {
    if (id === 'liquid') {
      return wealth.list
        .slice()
        .sort((a, b) => b.balance + b.frozen - (a.balance + a.frozen))
    }
    return wealth.list
  }, [id, wealth.list])

  const max =
    id === 'dividend'
      ? wealth.maxDividend
      : sourceList.reduce(
          (acc, item) =>
            Math.max(acc, id === 'liquid' ? item.balance + item.frozen : item.assets),
          0
        )

  const rankByUser = useMemo(() => {
    const map: Record<string, number> = {}
    if (id === 'liquid') {
      sourceList.forEach((item, index) => {
        map[item.userId] = index + 1
      })
    }
    return map
  }, [id, sourceList])

  const list = sourceList

  const getRank = useCallback(
    (item: TinygrailWealthItem) => {
      if (id === 'dividend') return item.dividendRank
      if (id === 'liquid') return rankByUser[item.userId] || 0
      return item.assetRank
    },
    [id, rankByUser]
  )

  const handleRenderItem = useCallback(
    ({ item }: { item: TinygrailWealthItem }) => (
      <Item
        item={item}
        rank={getRank(item)}
        tabKey={id}
        updated={wealth.updated}
        funds={wealth.funds}
        max={max}
      />
    ),
    [getRank, id, max, wealth.funds, wealth.updated]
  )

  const handleRefreshHeader = useCallback(() => $.fetchWealth(sort), [$, sort])

  const handleLocate = useCallback(() => {
    const assetsWealth = $.wealth('assets')
    const dividendWealth = $.wealth('dividend')
    const board = wealth.mine ? wealth : assetsWealth.mine ? assetsWealth : dividendWealth
    const mine = board.mine
    if (!mine) {
      info('暂无个人排名')
      return
    }
    const boardMode = board === dividendWealth ? 'dividend' : 'assets'
    const index = sourceList.findIndex(item => String(item.userId) === String(mine.userId))
    if (index < 0) {
      $.openDetail(mine, boardMode, board.updated, board.funds)
      return
    }
    setListLimit(limit => Math.max(limit, index + 1))
    setPendingScroll({
      userId: String(mine.userId)
    })
  }, [$, sourceList, wealth])

  const locatePending = $.state.locatePending
  const locateTarget = $.state.locateTarget
  const locateRef = useRef(handleLocate)
  locateRef.current = handleLocate
  useEffect(() => {
    if (!locatePending || locateTarget !== id || !wealth._loaded) return
    $.consumeLocate()
    locateRef.current()
  }, [$, id, locatePending, locateTarget, wealth._loaded])

  const handleShowRules = useCallback(() => $.showRules(), [$])

  useEffect(() => {
    if (!pendingScroll) return
    const index = list.findIndex(item => String(item.userId) === pendingScroll.userId)
    if (index < 0) {
      setPendingScroll(null)
      return
    }
    if (
      renderedList.length <= index ||
      String(renderedList[index]?.userId) !== pendingScroll.userId
    ) {
      setListLimit(limit => Math.max(limit, index + 1))
      return
    }

    scrollToIndexRef.current?.({
      index,
      viewPosition: 0.5,
      animated: true
    })
    setPendingScroll(null)
  }, [pendingScroll, renderedList, list])

  if (!wealth._loaded) {
    return (
      <View style={styles.listScroll}>
        {failed ? (
          <Touchable style={styles.failed} onPress={handleRefreshHeader}>
            <Text style={styles.failedText} size={13} lineHeight={20}>
              {id === 'dividend'
                ? '股息加载失败，点击重试'
                : id === 'liquid'
                  ? '流动资产加载失败，点击重试'
                  : '资产加载失败，点击重试'}
            </Text>
          </Touchable>
        ) : (
          <Loading style={styles.loading} color={_.colorTinygrailText} />
        )}
      </View>
    )
  }

  const emptyView = (
    <View style={styles.empty}>
      <Text style={styles.failedText} size={13} lineHeight={20}>
        暂无榜单数据
      </Text>
    </View>
  )

  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      forwardRef={handleRef}
      keyExtractor={keyExtractor}
      limit={listLimit}
      estimatedItemHeight={RICH_ITEM_ESTIMATE_HEIGHT}
      onPage={handlePage}
      style={styles.listScroll}
      contentContainerStyle={styles.listContent}
      data={list}
      renderItem={handleRenderItem}
      ListHeaderComponent={<ListHeader tabKey={id} onRules={handleShowRules} />}
      ListFooterComponent={
        list.length &&
        renderedList.length > 0 &&
        String(renderedList[renderedList.length - 1]?.userId) ===
          String(list[list.length - 1]?.userId) ? (
          <Text style={styles.footerText} size={11} lineHeight={16} align='center'>
            更新于 {formatUpdated(wealth.updated)}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={list.length ? undefined : emptyView}
      onHeaderRefresh={handleRefreshHeader}
      onScrollToIndexFailed={info => {
        scrollToOffsetRef.current?.({
          offset: RICH_ITEM_ESTIMATE_HEIGHT * Math.max(0, info.index - 1),
          animated: false
        })
      }}
    />
  )
}

export default observer(List)
