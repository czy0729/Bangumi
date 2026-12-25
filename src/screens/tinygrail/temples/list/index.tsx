/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 11:53:30
 *
 * 精炼天梯三列圣殿网格 (精炼排行单页本地分页, 最新圣殿网络分页, 共用卡片 UI)
 */
import { useCallback, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ListView, Loading, Text } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { useNavigation } from '@utils/hooks'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { Rank, SPACE, TempleCard } from '@tinygrail/ui'
import { EVENT } from '../ds'
import { memoStyles } from './styles'

import type { Ctx, ListProps, TempleGridItem } from '../types'

/** 精炼排行单页 100 条按 24 条一批本地放出 (3 列整除 = 每次 8 整行) */
const REFINE_BATCH_SIZE = 24

function List({ tab }: ListProps) {
  const { $ } = useStore<Ctx>()
  const navigation = useNavigation()
  const styles = memoStyles()
  const [width, setWidth] = useState(0)

  const isRefine = tab === 'refine'
  const listData = $.getTabList(tab)
  const items = isRefine ? $.refineList : $.templeLastList
  const padH = Number(styles.grid.paddingHorizontal) || SPACE.page
  const innerW = (width || _.window.width) - padH * 2
  const cellW = innerW / 3
  const cardW = Math.floor(cellW - SPACE.row)

  const handleHeaderRefresh = useCallback(() => {
    return $.fetchTab(tab)
  }, [$, tab])

  const handleFooterRefresh = useCallback(() => {
    return $.fetchTab('last', false)
  }, [$])

  const renderItem = useCallback(
    ({ item, index }: { item: TempleGridItem; index: number }) => {
      const charaTitle = (
        <View style={styles.titleRow}>
          {item.showRank && <Rank value={index + 1} />}
          <Text
            type='tinygrailPlain'
            size={11}
            lineHeight={16}
            bold
            numberOfLines={1}
            style={styles.titleText}
            accessibilityRole='link'
            accessibilityLabel={item.name}
            onPress={() =>
              navigation.push('TinygrailSacrifice', {
                monoId: item.characterId
              })
            }
          >
            {item.name}
          </Text>
        </View>
      )
      return (
        <View style={[styles.cell, { width: cellW }]}>
          <TempleCard
            width={cardW}
            cover={item.cover}
            level={item.level}
            refine={item.refine}
            assets={item.assets}
            sacrifices={item.sacrifices}
            avatar={item.avatar}
            ownerName={item.ownerName}
            ownerUserId={item.ownerUserId}
            event={EVENT}
            title={charaTitle}
          />
        </View>
      )
    },
    [cardW, cellW, navigation, styles.cell, styles.titleRow, styles.titleText]
  )

  if (!listData._loaded) {
    return (
      <View style={styles.loadingBox}>
        <Loading color={_.colorTinygrailText} />
      </View>
    )
  }

  const emptyView = (
    <View style={styles.empty}>
      <Text style={styles.secondary} size={13} align='center'>
        {isRefine ? '暂无精炼排行' : '暂无圣殿'}
      </Text>
    </View>
  )

  return (
    <View style={styles.wrap} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {isRefine ? (
        <PaginationList
          {...TINYGRAIL_LIST_PROPS}
          keyExtractor={keyExtractor}
          numColumns={3}
          limit={REFINE_BATCH_SIZE}
          style={styles.list}
          contentContainerStyle={styles.grid}
          data={items}
          renderItem={renderItem}
          ListEmptyComponent={items.length ? undefined : emptyView}
          onHeaderRefresh={handleHeaderRefresh}
        />
      ) : (
        <ListView
          {...TINYGRAIL_LIST_PROPS}
          keyExtractor={keyExtractor}
          numColumns={3}
          style={styles.list}
          contentContainerStyle={styles.grid}
          data={{
            list: items,
            pagination: listData.pagination,
            _loaded: listData._loaded,
            _filter: listData._filter
          }}
          renderItem={renderItem}
          ListEmptyComponent={emptyView}
          onHeaderRefresh={handleHeaderRefresh}
          onFooterRefresh={handleFooterRefresh}
        />
      )}
    </View>
  )
}

export default observer(List)

function keyExtractor(item: TempleGridItem) {
  return item.key
}
