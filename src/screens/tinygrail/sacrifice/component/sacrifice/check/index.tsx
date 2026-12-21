/*
 * @Author: czy0729
 * @Date: 2024-03-07 16:28:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 效率测试与最近一次献祭
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { tinygrailStore, useStore } from '@stores'
import { confirm, formatNumber, lastDate, stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Check() {
  const { $ } = useStore<Ctx>()
  const { lastSacrifice } = $.state
  const styles = memoStyles()
  const handleTest = useStableFn(() => {
    if (!tinygrailStore.checkAuth() || $.state.loading) return
    confirm(
      `当前角色测试献祭效率至少需要先献祭 (${$.testAmount}) 股，确定？`,
      () => $.doTestSacrifice(),
      '小圣杯助手'
    )
  })
  return (
    <View style={styles.row}>
      <Touchable style={styles.link} onPress={handleTest}>
        <Text style={styles.accent} size={12} bold>
          测试效率
        </Text>
      </Touchable>
      {!!lastSacrifice.time && (
        <Text style={stl(styles.fill, styles.secondary)} size={12} align='right' numberOfLines={2}>
          最近单价 {formatNumber(Number(lastSacrifice.total) / Number(lastSacrifice.amount), 1)} ·
          效率{' '}
          {formatNumber(
            (Number(lastSacrifice.total) / Number(lastSacrifice.amount) / $.current) * 100,
            0
          )}
          % · {lastDate(lastSacrifice.time)}
        </Text>
      )}
    </View>
  )
}

export default observer(Check)