/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 08:02:00
 *
 * 选择出战圣殿面板
 */
import { useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { ActionSheet, Flex, Text } from '@components'
import { PaginationList } from '@_'
import { useStableFn } from '@utils/hooks'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/styles'
import { Level, pageBgColor, TempleCard } from '@tinygrail/ui'
import { getDuelNameSize } from '../../utils'
import { BATCH_ROWS, COLUMNS, INITIAL_ROWS, PAGE_ROWS } from './ds'
import { memoStyles } from './styles'

import type { ListRenderItemInfo } from 'react-native'
import type { HeroRow, Props } from './types'

function HeroPicker({ show, hero, heroes, heroTotal, selectHero, onClose }: Props) {
  const styles = memoStyles()

  const rows = useMemo(() => {
    const next: HeroRow[] = []
    for (let i = 0; i < heroes.length; i += COLUMNS) {
      const slice = heroes.slice(i, i + COLUMNS)
      if (slice.length) next.push({ id: String(slice[0].Id ?? i), items: slice })
    }
    return next
  }, [heroes])

  const handleRenderRow = useStableFn(({ item }: ListRenderItemInfo<HeroRow>) => (
    <View style={styles.row}>
      {item.items.map(temple => (
        <TempleCard
          key={temple.Id}
          selection={temple.Id === hero.id ? 'bid' : undefined}
          cover={temple.Icon}
          width={styles.cell.width}
          level={temple.Level}
          refine={temple.Refine}
          assets={temple.Assets}
          sacrifices={temple.Sacrifices}
          imageViewer={false}
          accessibilityRole='button'
          accessibilityState={{ selected: temple.Id === hero.id }}
          accessibilityLabel={`${temple.Name}，精炼 ${temple.Refine}`}
          onPress={() => {
            selectHero(temple)
            onClose()
          }}
          title={
            <Flex style={styles.title} justify='center'>
              <Level value={temple.Level} />
              <Text
                style={styles.name}
                type='tinygrailPlain'
                size={getDuelNameSize(temple.Name || '', 12, 10)}
                bold
                numberOfLines={1}
              >
                {temple.Name}
              </Text>
            </Flex>
          }
        />
      ))}
    </View>
  ))

  return (
    <ActionSheet
      show={show}
      size='large'
      title={`选择出战圣殿 · ${heroTotal} 座`}
      backgroundColor={pageBgColor()}
      scrollEnabled={false}
      contentContainerStyle={styles.sheet}
      onClose={onClose}
    >
      {heroTotal > heroes.length && (
        <Text style={styles.tip} type='tinygrailText' size={12} align='center'>
          仅展示前 {heroes.length} 座圣殿
        </Text>
      )}
      <PaginationList
        {...TINYGRAIL_LIST_PROPS}
        style={styles.list}
        contentContainerStyle={styles.content}
        data={rows}
        extraData={hero.id}
        limit={PAGE_ROWS}
        keyExtractor={item => item.id}
        initialNumToRender={INITIAL_ROWS}
        maxToRenderPerBatch={BATCH_ROWS}
        showMesume={false}
        renderItem={handleRenderRow}
      />
    </ActionSheet>
  )
}

export default observer(HeroPicker)
