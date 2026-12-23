/*
 * @Author: czy0729
 * @Date: 2026-12-23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24
 *
 * 最新圣殿三列网格列表 (与资产重组圣殿同款卡片)
 */
import { useCallback, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ListView, Text } from '@components'
import { _, useStore } from '@stores'
import { HTMLDecode } from '@utils'
import { useNavigation } from '@utils/hooks'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { SPACE, TempleCard } from '@tinygrail/ui'
import { EVENT } from '../ds'
import { memoStyles } from './styles'

import type { ListEmpty } from '@types'
import type { Ctx, TempleLastItem } from '../types'

function List() {
  const { $ } = useStore<Ctx>()
  const navigation = useNavigation()
  const styles = memoStyles()
  const [width, setWidth] = useState(0)

  const padH = Number(styles.grid.paddingHorizontal) || SPACE.page
  const innerW = (width || _.window.width) - padH * 2
  const cellW = innerW / 3
  const cardW = Math.floor(cellW - SPACE.row)

  const renderItem = useCallback(
    ({ item }: { item: TempleLastItem }) => {
      const owner = HTMLDecode(item.nickname || item.userId)
      return (
        <View style={[styles.cell, { width: cellW }]}>
          <TempleCard
            width={cardW}
            cover={item.cover || ''}
            level={item.level}
            assets={item.assets}
            sacrifices={item.sacrifices}
            avatar={item.avatar}
            ownerName={owner}
            ownerUserId={item.userId}
            event={EVENT}
            title={
              <Text
                type='tinygrailPlain'
                size={11}
                lineHeight={16}
                bold
                numberOfLines={1}
                accessibilityRole='link'
                accessibilityLabel={HTMLDecode(item.name)}
                onPress={() =>
                  navigation.push('TinygrailSacrifice', {
                    monoId: String(item.id)
                  })
                }
              >
                {HTMLDecode(item.name)}
              </Text>
            }
          />
        </View>
      )
    },
    [cardW, cellW, navigation, styles.cell]
  )

  return (
    <View style={styles.wrap} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      <ListView
        {...TINYGRAIL_LIST_PROPS}
        keyExtractor={keyExtractor}
        numColumns={3}
        style={styles.list}
        contentContainerStyle={styles.grid}
        data={$.templeLast as ListEmpty<TempleLastItem>}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.secondary} size={13} align='center'>
              暂无圣殿
            </Text>
          </View>
        }
        onHeaderRefresh={$.onHeaderRefresh}
        onFooterRefresh={$.fetchTempleLast}
      />
    </View>
  )
}

export default observer(List)

function keyExtractor(item: TempleLastItem) {
  return `${item.id}|${item.userId}`
}
