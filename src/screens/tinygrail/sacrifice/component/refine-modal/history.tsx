/*
 * @Author: czy0729
 * @Date: 2026-12-20 18:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 精炼记录与累计扣费
 */
import { FlatList, View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { stl } from '@utils'
import { GrailOrbitMark } from '@tinygrail/ui'
import { amount, fee, historyChange, historyOdds, MODES } from '../../refine'
import { COLORS } from './ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function History() {
  const { $ } = useStore<Ctx>()
  const { refinePanel: panel, refineBusy, refineMoreError } = $.state
  if (!panel) return null

  const styles = memoStyles()
  const { Attempts, TotalCost, History: rows } = panel
  return (
    <FlatList
      data={rows}
      keyExtractor={row => String(row.Id)}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.notice}>
          <Text style={styles.secondary} size={13}>
            新版累计 {amount(Attempts)} 次 · 原始扣费
          </Text>
          <Text type='tinygrailPlain' size={20} bold>
            {amount(TotalCost)} cc
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.record}>
          <View style={styles.between}>
            <View style={styles.detail}>
              <GrailOrbitMark size={12} color={COLORS[item.Outcome]} />
              <Text type='tinygrailPlain' bold>
                {historyChange(item)}
              </Text>
            </View>
            <Text type='tinygrailPlain' bold>
              {fee(item.Cost)}
            </Text>
          </View>
          <View style={styles.between}>
            <Text style={styles.secondary} size={12}>
              {item.LogTime.slice(0, 16).replace('T', ' ')}
            </Text>
            <Text style={styles.secondary} size={12}>
              {MODES[item.Mode]}精炼 · 1 股固定资产
            </Text>
          </View>
          <Text style={styles.secondary} size={12} lineHeight={1.5}>
            {historyOdds(item.Odds)}
          </Text>
        </View>
      )}
      ListEmptyComponent={
        <Text style={stl(styles.empty, styles.secondary)} size={14} lineHeight={1.6}>
          还没有精炼记录。旧等级已保留，消耗从新版首次精炼开始统计。
        </Text>
      }
      ListFooterComponent={
        rows.length > 0 && rows.length < Attempts ? (
          <Touchable style={styles.center} disabled={!!refineBusy} onPress={$.fetchEarlierRefine}>
            <Text type='tinygrailPlain' size={14} align='center' bold>
              {refineBusy
                ? '读取中…'
                : refineMoreError
                ? `${refineMoreError}，点击重试`
                : '更早记录'}
            </Text>
          </Touchable>
        ) : null
      }
    />
  )
}

export default observer(History)
