/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:26:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 持仓、固定资产及行情摘要
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { _, useStore } from '@stores'
import { formatNumber, toFixed } from '@utils'
import TinygrailProgress from '@tinygrail/_/progress'
import { GrailDivider } from '@tinygrail/ui'
import { memoStyles } from '../styles'

import type { Ctx } from '../../../types'

export const Holdings = observer(function Holdings() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { amount } = $.userLogs
  const assets = $.myTemple.assets ?? $.userLogs.sacrifices ?? 0
  return (
    <View style={styles.assets}>
      <View style={styles.asset}>
        <Text style={styles.silver} size={10} lineHeight={13}>
          持有活股
        </Text>
        <Text
          style={amount ? styles.gold : styles.silver}
          size={amount ? 22 : 15}
          lineHeight={21}
          bold={!!amount}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {amount ? formatNumber(Number(amount), 0) : '无持股'}
        </Text>
      </View>
      <View style={styles.asset}>
        <Text style={styles.silver} size={10} lineHeight={13}>
          固定资产
        </Text>
        <Text
          style={!amount && assets ? styles.gold : styles.value}
          size={19}
          lineHeight={21}
          bold
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {formatNumber(assets, 0)}
        </Text>
      </View>
    </View>
  )
})

export const Temple = observer(function Temple() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { refine, userStarForces } = $.myTemple
  const assets = $.myTemple.assets ?? $.userLogs.sacrifices ?? 0
  const sacrifices = $.myTemple.sacrifices || $.userLogs.sacrifices || 0
  return (
    <View style={styles.temple}>
      <View style={styles.assetBar}>
        {!!sacrifices && (
          <TinygrailProgress
            size='sm'
            onHero={_.isDark}
            assets={assets}
            sacrifices={sacrifices}
            refine={refine}
            star={userStarForces >= 10000}
          />
        )}
      </View>
      {!!refine && !$.myTemple.cover && !$.icon && (
        <Text style={styles.value} size={12} bold>
          精炼 +{refine}
        </Text>
      )}
      <Text style={styles.value} size={12} bold>
        星之力 +{formatNumber($.starForces, 0)}
      </Text>
      {!!userStarForces && (
        <Text style={styles.silver} size={11}>
          累计贡献 {formatNumber(userStarForces, 0)}
        </Text>
      )}
    </View>
  )
})

export const Price = observer(function Price() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  return (
    <View style={styles.price}>
      <Text style={styles.secondary} size={11}>
        现价
      </Text>
      <Text style={styles.number} type='tinygrailPlain' size={16} lineHeight={19} bold>
        ₵{$.current && toFixed($.current, 1)}
      </Text>
    </View>
  )
})

function Detail() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  return (
    <View style={styles.quote}>
      <GrailDivider />
      {[
        ['发行价', `₵${toFixed(Number($.issuePrice || 0), 1)}`],
        ['市值', formatNumber($.marketValue, 0, $.short)],
        ['流通量', formatNumber($.total, 0, $.short)]
      ].map(([label, value]) => (
        <View key={label} style={styles.metric}>
          <Text style={styles.secondary} size={11} align='right'>
            {label}
          </Text>
          <Text
            style={styles.number}
            type='tinygrailPlain'
            size={12}
            align='right'
            numberOfLines={1}
            adjustsFontSizeToFit
            bold
          >
            {value}
          </Text>
        </View>
      ))}
    </View>
  )
}

export default observer(Detail)