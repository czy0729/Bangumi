/*
 * @Author: czy0729
 * @Date: 2024-03-07 16:57:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 献祭与出售数量
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Input, Text } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { confirm, formatNumber } from '@utils'
import { useMount, useStableFn } from '@utils/hooks'
import { GrailSubmit } from '@tinygrail/ui'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Amount() {
  const { $ } = useStore<Ctx>()
  useMount(() => {
    $.fetchQueueUnique([$.fetchUserLogs])
  })
  const handleSubmit = useStableFn(() => {
    if (!tinygrailStore.checkAuth() || $.state.loading) return
    const { isSale, amount } = $.state
    confirm(
      `确定${isSale ? '出售给英灵殿' : '献祭'} ${amount} 股？`,
      () => $.doSacrifice(),
      '小圣杯助手'
    )
  })
  const styles = memoStyles()
  const { loading, amount, isSale } = $.state
  const { sacrifices = 0 } = $.userLogs
  return (
    <>
      <View style={styles.label}>
        <Text type='tinygrailPlain' size={13} lineHeight={18} bold>
          {isSale ? '出售' : '献祭'}数量（股）
        </Text>
        {!!sacrifices && !isSale && (
          <View style={styles.stat}>
            <Text style={styles.statLabel} size={11} lineHeight={14}>
              已献祭
            </Text>
            <Text style={styles.statValue} type='tinygrailPlain' size={14} lineHeight={18} bold>
              {formatNumber(sacrifices, 0)}
            </Text>
            <Text style={styles.statLabel} size={11} lineHeight={14}>
              股
            </Text>
          </View>
        )}
      </View>
      <View style={styles.row}>
        <View style={styles.fill}>
          <Input
            style={styles.field}
            keyboardType='numeric'
            value={String(Math.floor(amount))}
            clearButtonMode='never'
            onChangeText={$.changeAmount}
          />
        </View>
        <View style={styles.submitWidth}>
          <GrailSubmit
            title={isSale ? '出售' : '献祭'}
            direction={isSale ? 'ask' : undefined}
            loading={loading}
            onPress={handleSubmit}
          />
        </View>
      </View>
    </>
  )
}

export default observer(Amount)