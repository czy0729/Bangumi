/*
 * @Author: czy0729
 * @Date: 2019-05-17 00:06:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2025-12-31 02:51:29
 *
 * 搜索历史
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, Heatmap, Iconfont, Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { confirmDanger } from '@utils'
import { useStableFn } from '@utils/hooks'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function History() {
  const { $ } = useStore<Ctx>()

  const handleClearAll = useStableFn(() => {
    confirmDanger('清除后无法恢复，确定清除全部搜索历史？', $.deleteHistoryAll)
  })

  const { history } = $.state
  if (!history.length || $.state.value !== '') return null

  const styles = memoStyles()

  return (
    <View style={_.mt.sm}>
      <Flex style={styles.wrap} wrap='wrap'>
        {history.map(item => (
          <View key={item} style={styles.chip}>
            <Touchable style={styles.chipText} onPress={() => $.selectHistory(item)}>
              <Text size={13} numberOfLines={1}>
                {item}
              </Text>
            </Touchable>
            <Touchable style={styles.close} onPress={() => $.deleteHistory(item)}>
              <Iconfont name='md-close' size={12} />
            </Touchable>
          </View>
        ))}
      </Flex>

      <View style={styles.clear}>
        <Touchable style={styles.clearBtn} onPress={handleClearAll}>
          <Text type='sub' size={13} bold>
            清除历史
          </Text>
        </Touchable>
      </View>

      <Heatmap right={52} id='搜索.选择历史' />
      <Heatmap id='搜索.删除历史' transparent />
    </View>
  )
}

export default observer(History)
