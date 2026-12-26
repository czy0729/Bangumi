/*
 * @Author: czy0729
 * @Date: 2019-09-19 00:35:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:30:00
 *
 * 资金日志列表
 */
import { useEffect, useMemo } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Loading, Text, Touchable } from '@components'
import { PaginationList } from '@_'
import { _, useStore } from '@stores'
import { feedback } from '@utils'
import { TINYGRAIL_LIST_PROPS } from '@tinygrail/styles'
import { collectCharacterIds } from '../item/utils'
import { filterBalanceList, renderItem } from './utils'
import { ITEM_ESTIMATE_HEIGHT, LIMIT } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function List({ title = '全部' }: Props) {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const balance = $.balance
  const itemsType = title === '道具' ? $.state.itemsType : '全部'
  // balance 原地合并写回对象引用不变, memo 需依赖会随写入变化的 balance.list
  const balanceList = balance.list
  const data = useMemo(
    () => filterBalanceList(balanceList, title, itemsType),
    [balanceList, title, itemsType]
  )
  const characterIdsKey = useMemo(() => collectCharacterIds(data).join(','), [data])

  useEffect(() => {
    if (!characterIdsKey) return

    $.fetchCharacterNames(characterIdsKey.split(',').map(Number))
  }, [$, characterIdsKey])

  const elNoMore = useMemo(
    () => (
      <Flex style={styles.footer} justify='center'>
        <Touchable
          onPress={async () => {
            await $.fetchBalance(false)
            feedback(true)
          }}
        >
          <Text type='tinygrailText'>点击加载更多</Text>
        </Touchable>
      </Flex>
    ),
    [$, styles.footer]
  )

  if (!balance._loaded) {
    if ($.state._error) {
      return (
        <View style={styles.reset}>
          <Touchable onPress={() => $.fetchBalance(true)}>
            <Text type='tinygrailText' size={13} lineHeight={20} align='center'>
              加载失败，点击重试
            </Text>
          </Touchable>
        </View>
      )
    }

    return <Loading style={styles.state} color={_.colorTinygrailText} />
  }

  return (
    <PaginationList
      {...TINYGRAIL_LIST_PROPS}
      style={styles.list}
      contentContainerStyle={styles.content}
      data={data}
      limit={LIMIT}
      estimatedItemHeight={ITEM_ESTIMATE_HEIGHT}
      renderItem={renderItem}
      footerEmptyDataComponent={elNoMore}
      footerNoMoreDataComponent={elNoMore}
      ListEmptyComponent={
        data.length ? undefined : (
          <View style={styles.empty}>
            <Text style={styles.secondary} size={13} lineHeight={20}>
              暂无资金记录
            </Text>
          </View>
        )
      }
      onHeaderRefresh={$.fetchBalance}
    />
  )
}

export default observer(List)
