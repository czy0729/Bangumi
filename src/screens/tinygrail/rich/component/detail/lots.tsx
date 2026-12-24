/*
 * @Author: czy0729
 * @Date: 2026-12-25 01:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 01:35:00
 *
 * 财富榜持仓明细分页列表
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { GrailChip } from '@tinygrail/ui'
import { formatQuantity, fullAmount, fullPrice } from '../../utils'
import { memoStyles } from './styles'

import type { LotsPanelProps } from './types'

function LotsPanel({ kind, lots, updated, owner, onLoad, onReloadBoard }: LotsPanelProps) {
  const styles = memoStyles()

  if (lots.loading) {
    return (
      <View style={styles.lotsBody}>
        <Text style={styles.desc} size={12} lineHeight={18}>
          正在读取明细…
        </Text>
      </View>
    )
  }

  if (lots.error || !lots.data) {
    return (
      <View style={styles.lotsBody}>
        <View style={styles.actionRow}>
          <Text style={styles.desc} size={12} lineHeight={18}>
            明细读取失败
          </Text>
          <GrailChip title='重试' icon='md-refresh' onPress={() => onLoad(kind, lots.page)} />
        </View>
      </View>
    )
  }

  const data = lots.data
  if (data.updated !== updated || data.owner !== owner) {
    return (
      <View style={styles.lotsBody}>
        <Text style={styles.notice} size={12} lineHeight={18}>
          榜单已更新，明细需刷新
        </Text>
        <GrailChip
          title='刷新榜单'
          icon='md-refresh'
          style={styles.chipStart}
          onPress={onReloadBoard}
        />
      </View>
    )
  }

  const pageSize = data.pageSize || 20
  const pages = Math.max(1, Math.ceil(data.total / pageSize))
  return (
    <View style={styles.lotsBody}>
      <Text style={styles.desc} size={11} lineHeight={16}>
        共 {formatQuantity(data.total)} 条
      </Text>
      {data.items.length ? (
        <View style={styles.lotWrap}>
          {data.items.map(lot => (
            <View key={lot.id} style={styles.lotItem}>
              <View style={styles.lotHead}>
                <Text style={styles.lotName} size={13} lineHeight={20} numberOfLines={1}>
                  #{lot.id} {lot.name}
                </Text>
                <Text style={styles.lotValue} size={13} lineHeight={20} bold numberOfLines={1}>
                  ₵{fullAmount(lot.value)}
                </Text>
              </View>
              <Text style={styles.lotMeta} size={11} lineHeight={16} numberOfLines={1}>
                {formatQuantity(lot.quantity)} {kind === 'stocks' ? '股' : '份'} × ₵
                {fullPrice(lot.price)}
                {kind === 'temples' ? ' × 50%' : ''}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.desc} size={12} lineHeight={18}>
          暂无明细
        </Text>
      )}
      {pages > 1 && (
        <View style={styles.pager}>
          <GrailChip
            title='上一页'
            disabled={lots.page <= 1}
            onPress={() => onLoad(kind, lots.page - 1)}
          />
          <Text style={styles.pagerText} size={11} lineHeight={16} numberOfLines={1}>
            第 {lots.page} / {pages} 页
          </Text>
          <GrailChip
            title='下一页'
            disabled={lots.page >= pages}
            onPress={() => onLoad(kind, lots.page + 1)}
          />
        </View>
      )}
    </View>
  )
}

export default observer(LotsPanel)
