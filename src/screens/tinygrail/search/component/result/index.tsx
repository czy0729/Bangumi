/*
 * @Author: czy0729
 * @Date: 2020-11-05 12:14:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 12:00:00
 *
 * 角色搜索结果
 */
import { FlatList, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Highlight, Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber, HTMLDecode, toFixed } from '@utils'
import { useStableFn } from '@utils/hooks'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/_/ds'
import { GrailBadge, GrailChip, GrailRow, Level } from '@tinygrail/ui'
import { memoStyles } from '../../styles'
import { styles } from './styles'

import type { ListRenderItemInfo } from 'react-native'
import type { Ctx, SearchItem } from '../../types'

const Item = observer(function Item(item: SearchItem) {
  const { $, navigation } = useStore<Ctx>()
  const ui = memoStyles()
  const { id, Name, Icon, ICO, UserAmount, UserTotal, Sacrifices } = item
  const chara = $.chara(id)
  const name = HTMLDecode(Name || `#${id}`)
  const assets = ICO ? undefined : Sacrifices === 0 ? 0 : $.fixedAssets[id]
  const fixed = assets ?? Sacrifices
  const showBadges = !ICO && (UserAmount != null || UserTotal != null || fixed != null)
  const handlePress = useStableFn(() => $.openCharacter(navigation, id, !!ICO))
  const characterId = (
    <Text style={ui.secondary} size={11} lineHeight={15} numberOfLines={1}>
      #{id}
    </Text>
  )

  return (
    <Touchable accessibilityRole='button' onPress={handlePress}>
      <View pointerEvents='none'>
        <GrailRow
          id={id}
          icon={Icon || chara.icon}
          name={name}
          title={
            <>
              <Highlight
                style={styles.name}
                type='tinygrailPlain'
                size={15}
                lineHeight={18}
                numberOfLines={1}
                value={$.state.value}
                bold
                split
              >
                {name}
              </Highlight>
              {ICO ? (
                <GrailBadge tone='gold'>ICO</GrailBadge>
              ) : (
                <Level value={item.Level} st={item.ZeroCount ?? chara.st} />
              )}
            </>
          }
          right={
            !ICO && (
              <Text style={styles.price} type='tinygrailPlain' size={14} numberOfLines={1} bold>
                {chara.current ? `₵${toFixed(chara.current, 2)}` : '—'}
              </Text>
            )
          }
          meta={
            showBadges ? (
              <Flex style={styles.badges} wrap='wrap'>
                {UserAmount != null && (
                  <GrailBadge tone='gold'>{`可用 ${formatNumber(UserAmount, 0)}`}</GrailBadge>
                )}
                {UserTotal != null && (
                  <GrailBadge tone='share'>{`持股 ${formatNumber(UserTotal, 0)}`}</GrailBadge>
                )}
                {fixed != null && (
                  <GrailBadge tone='asset'>
                    {`${assets == null ? '固定资产上限' : '固定资产'} ${formatNumber(fixed, 0)}`}
                  </GrailBadge>
                )}
              </Flex>
            ) : (
              characterId
            )
          }
          status={showBadges && characterId}
        />
      </View>
    </Touchable>
  )
})

function renderItem({ item }: ListRenderItemInfo<SearchItem>) {
  return <Item {...item} />
}

function keyExtractor(item: SearchItem) {
  return String(item.id)
}

function Result() {
  const { $, navigation } = useStore<Ctx>()
  const ui = memoStyles()
  const { list, status } = $.state
  const handleRetry = useStableFn(() => $.doSearch(navigation))

  if (status === 'searching') return null
  if (!list.length) {
    const failed = status === 'error' || status === 'missing'
    const message = status === 'missing' ? '未能获取该 ID 的角色信息' : '查询失败'
    return (
      <Flex style={ui.empty} direction='column'>
        <Text type='tinygrailPlain' size={15} bold>
          {failed ? message : '没有找到匹配的角色'}
        </Text>
        {failed ? (
          <GrailChip title='重试' icon='md-refresh' onPress={handleRetry} />
        ) : (
          <Text style={ui.secondary} size={13}>
            试试更短的名字或数字 ID
          </Text>
        )}
      </Flex>
    )
  }

  return (
    <FlatList
      {...TINYGRAIL_LIST_PROPS}
      contentContainerStyle={ui.content}
      keyboardShouldPersistTaps='handled'
      keyboardDismissMode='on-drag'
      automaticallyAdjustKeyboardInsets
      data={list}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      ListHeaderComponent={
        <Flex style={ui.heading}>
          <Text type='tinygrailPlain' size={16} lineHeight={22} bold>
            搜索结果
          </Text>
          <GrailBadge>{list.length}</GrailBadge>
        </Flex>
      }
    />
  )
}

export default observer(Result)
