/*
 * @Author: czy0729
 * @Date: 2021-03-02 10:30:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 05:50:00
 *
 * 通天塔榜单拼格 (24 档一行 3 个, 100 人档一行 4 个)
 */
import { useCallback, useEffect, useRef } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Loading, Text, Touchable } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { formatNumber } from '@utils'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { GrailStarForce } from '@tinygrail/ui'
import { getGridCardWidth, getGridColumns, isHolding } from '../../utils'
import { GRID_LIMIT } from './ds'
import { keyExtractor } from './utils'
import Item from '../item'
import { memoStyles } from './styles'

import type { ListViewInstance, ScrollToOffset } from '@components'
import type { TinygrailItem } from '@types'
import type { Ctx } from '../../types'

function Summary({ minStarForces }: { minStarForces: number }) {
  const styles = memoStyles()
  return (
    <View style={styles.summary}>
      <GrailStarForce />
      <Text style={styles.label} size={12} lineHeight={18}>
        门槛星之力
      </Text>
      <Text style={styles.summaryValue} type='tinygrailPlain' size={12} lineHeight={18} bold>
        {minStarForces ? formatNumber(minStarForces, 0) : '—'}
      </Text>
    </View>
  )
}

const StableSummary = observer(Summary)

function List() {
  const { $ } = useStore<Ctx>()
  const { page, limit, label, error, holdingError } = $.state
  const isSelf = label === '持仓'
  const viewportWidth = _.window.width
  const numColumns = getGridColumns(limit)
  const cardWidth = getGridCardWidth(viewportWidth, numColumns)
  const pageKey = `${page}|${limit}`
  const compact = numColumns === 4
  const styles = memoStyles()
  const scrollToOffsetRef = useRef<ScrollToOffset>(null)
  const holdingMap = isSelf ? $.holdingMap : null

  const handleRef = useCallback((ref: ListViewInstance | null) => {
    if (ref?.scrollToOffset) scrollToOffsetRef.current = ref.scrollToOffset
  }, [])

  const handleRenderItem = useCallback(
    ({ item, index }: { item: unknown; index: number }) => {
      const lastInRow = index % numColumns === numColumns - 1
      const data = item as TinygrailItem
      return (
        <Item
          item={data}
          width={cardWidth}
          compact={compact}
          dimmed={!!holdingMap && !isHolding(holdingMap[data.id])}
          style={!lastInRow ? styles.cellGap : undefined}
        />
      )
    },
    [cardWidth, compact, numColumns, holdingMap, styles.cellGap]
  )

  useEffect(() => {
    scrollToOffsetRef.current?.({ offset: 0, animated: false })
  }, [pageKey])

  const loading = !$.star._loaded || (isSelf && !$.holdingLoaded)
  const failed = loading && ($.star._loaded ? holdingError : error)
  const list = loading ? [] : $.displayList
  const emptyView = loading ? (
    <View style={styles.placeholder}>
      {failed ? (
        <Touchable style={styles.retry} onPress={$.refresh}>
          <Text style={styles.failedText} size={13} lineHeight={20}>
            加载失败，点击重试
          </Text>
        </Touchable>
      ) : (
        <Loading style={styles.loading} color={_.colorTinygrailIcon} />
      )}
    </View>
  ) : (
    <View style={styles.empty}>
      <Text style={styles.failedText} size={13} lineHeight={20}>
        暂无榜单数据
      </Text>
    </View>
  )

  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      key={`${pageKey}|${numColumns}`}
      forwardRef={handleRef}
      alwaysBounceVertical
      resetKey={pageKey}
      style={styles.listScroll}
      contentContainerStyle={styles.content}
      data={list}
      keyExtractor={keyExtractor}
      limit={GRID_LIMIT}
      numColumns={numColumns}
      renderItem={handleRenderItem}
      ListHeaderComponent={
        loading ? undefined : <StableSummary minStarForces={$.minStarForces} />
      }
      ListEmptyComponent={emptyView}
      onHeaderRefresh={$.refresh}
      showFooter={false}
    />
  )
}

export default observer(List)
