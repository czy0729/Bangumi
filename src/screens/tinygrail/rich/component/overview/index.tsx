/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 12:00:00
 *
 * 番市首富个人资产 / 股息总览 (参考资产重组主卡两层)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, LinearGradient, Text, Touchable } from '@components'
import { useStore } from '@stores'
import {
  GrailOrbitMark,
  GrailWealthBar,
  ROW_AVATAR_SIZE,
  heroBlueGradient
} from '@tinygrail/ui'
import TinygrailAvatar from '@tinygrail/_/avatar'
import { WEALTH_STAR_SIZE } from '../../ds'
import { compactAmount, fullAmount, wealthParts, wealthSort } from '../../utils'
import { EVENT } from '../item/ds'
import Movement from '../movement'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'
import type { WealthMetric } from '../../utils'
import type { Props } from './types'

function Overview({ tabKey }: Props) {
  const { $, navigation } = useStore<Ctx>()
  const styles = memoStyles()
  const metric: WealthMetric = tabKey === 'dividend' ? 'dividend' : 'assets'

  const wealth = $.wealth(wealthSort(tabKey))
  const assetsWealth = $.wealth('assets')
  const dividendWealth = $.wealth('dividend')
  const board = wealth.mine ? wealth : assetsWealth.mine ? assetsWealth : dividendWealth
  const boardMode: WealthMetric = board === dividendWealth ? 'dividend' : 'assets'
  const mine = board.mine
  if (!mine) {
    return (
      <View style={styles.wrap}>
        <View style={styles.loginBox}>
          <Text style={styles.loginText} size={12} lineHeight={18}>
            登录后可查看我的资产和排名
          </Text>
        </View>
      </View>
    )
  }

  const parts = wealthParts(metric, mine)
  const total = metric === 'dividend' ? mine.share : mine.assets
  const rank = metric === 'dividend' ? mine.dividendRank : mine.assetRank
  const gradient = heroBlueGradient()

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <LinearGradient
          style={styles.hero}
          colors={gradient.colors}
          start={gradient.start}
          end={gradient.end}
          hue={false}
        >
          <View style={styles.head}>
            <TinygrailAvatar
              navigation={navigation}
              src={mine.avatar}
              size={ROW_AVATAR_SIZE}
              userId={mine.userId}
              name={mine.nickname}
              last={$.lastActive(mine.userId)}
              event={EVENT}
            />
            <View style={styles.identity}>
              <Text style={styles.name} size={15} lineHeight={22} bold numberOfLines={1}>
                {mine.nickname || mine.userId}
              </Text>
              <Text style={styles.silver} size={12} lineHeight={18} numberOfLines={1}>
                我的{metric === 'dividend' ? '税前周股息' : '总资产'}
              </Text>
            </View>
            <Touchable
              style={styles.link}
              onPress={() => $.openDetail(mine, boardMode, board.updated, board.funds)}
            >
              <Text style={styles.value} size={12} lineHeight={18} bold>
                计算明细
              </Text>
              <Iconfont name='md-navigate-next' size={18} color={styles.silver.color} />
            </Touchable>
          </View>
          <View style={styles.totalRow}>
            <Text
              style={styles.total}
              size={22}
              lineHeight={28}
              bold
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              ₵{fullAmount(total)}
            </Text>
            <View style={styles.rankLine}>
              <Text style={styles.value} size={14} lineHeight={20} bold numberOfLines={1}>
                {rank > 0 ? `第 ${rank} 名` : '未上榜'}
              </Text>
              {metric === 'assets' && rank > 0 && (
                <Movement base={mine.lastIndex} rank={mine.assetRank} />
              )}
            </View>
          </View>
        </LinearGradient>

        <View style={styles.marketBody}>
          <Text style={styles.caption} size={11} lineHeight={16}>
            {metric === 'dividend' ? '股息构成' : '资产构成'}
          </Text>
          <GrailWealthBar
            parts={parts.map(part => ({ key: part.key, value: part.value, color: part.color }))}
            total={total}
          />
          <View style={styles.metrics}>
            {parts.map(part => (
              <View key={part.key} style={styles.metric}>
                <View style={styles.metricLabel}>
                  <GrailOrbitMark size={WEALTH_STAR_SIZE} color={part.color} />
                  <Text style={styles.caption} size={11} lineHeight={16} numberOfLines={1}>
                    {part.label}
                  </Text>
                </View>
                <Text
                  style={styles.metricValue}
                  type='tinygrailPlain'
                  size={13}
                  lineHeight={20}
                  bold
                  numberOfLines={1}
                >
                  ₵{compactAmount(part.value)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  )
}

export default observer(Overview)
