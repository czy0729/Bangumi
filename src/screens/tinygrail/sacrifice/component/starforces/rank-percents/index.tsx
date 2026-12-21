/*
 * @Author: czy0729
 * @Date: 2024-03-07 17:40:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 通天塔档位与快捷填入
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { _, useStore } from '@stores'
import { decimal, stl } from '@utils'
import Rank from '@tinygrail/_/rank'
import { calculateRatio } from '@tinygrail/_/utils'
import { memoStyles } from './styles'

import type { Ctx, RankStep } from '../../../types'

function RankPercents() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const ranks = $.rankPercents as RankStep[]
  return (
    <View style={styles.rankPercents}>
      <View style={styles.header}>
        <Text style={stl(styles.rank, styles.secondary)} size={11}>
          排名
        </Text>
        <Text style={stl(styles.distance, styles.secondary)} size={11} align='right'>
          需灌注
        </Text>
        {['股息', '倍率', '总息变化'].map(label => (
          <Text key={label} style={stl(styles.fill, styles.secondary)} size={11} align='right'>
            {label}
          </Text>
        ))}
      </View>
      {ranks.map((item, index) => {
        const last = index === ranks.length - 1
        return (
          <Touchable
            key={last ? 'current' : item.rank}
            style={stl(styles.item, last && styles.current)}
            disabled={last}
            onPress={() => $.changeStarForces(item.distance)}
          >
            <View style={styles.rank}>
              <Rank
                style={!last && { backgroundColor: _.colorTinygrailBg, color: styles.secondary.color }}
                value={item.rank}
              />
            </View>
            <Text
              style={stl(styles.distance, styles.accent)}
              size={12}
              align='right'
              bold
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {last ? `当前 ${item.text}` : decimal(item.distance)}
            </Text>
            <Text style={styles.fill} size={13} type='tinygrailPlain' align='right'>
              +{item.rate}
            </Text>
            <Text style={stl(styles.fill, styles.secondary)} size={12} align='right'>
              ×{calculateRatio(item.rank)}
            </Text>
            <Text style={styles.fill} size={12} type='tinygrailPlain' align='right'>
              {last ? '—' : `${String(item.totalRate).startsWith('-') ? '' : '+'}${item.totalRate}`}
            </Text>
          </Touchable>
        )
      })}
    </View>
  )
}

export default observer(RankPercents)