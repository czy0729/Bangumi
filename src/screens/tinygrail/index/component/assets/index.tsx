/*
 * @Author: czy0729
 * @Date: 2019-11-17 01:37:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-04-20 17:53:47
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Iconfont, Text, Touchable } from '@components'
import { useStore } from '@stores'
import MenuItem from '../menu-item'
import { formatChange, formatValue } from './utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../types'

function Assets() {
  const { $ } = useStore<Ctx>()
  const styles = memoStyles()
  const { currentBalance, currentTotal, lastBalance, lastTotal } = $.state
  const { balance, _loaded } = $.assets
  const toggleLabel = $.short ? '显示完整金额' : '缩略金额'

  function amount(title: string, value: number, current: number, last: number, primary = false) {
    const ready = !!_loaded && Number.isFinite(value)
    const change = ready && current === value && formatChange(current, last, $.short)
    return (
      <View style={styles.asset}>
        <Text style={styles.silver} size={11} lineHeight={14} align='center'>
          {title}
        </Text>
        <Text
          style={primary ? styles.gold : styles.value}
          align='center'
          size={22}
          lineHeight={23}
          numberOfLines={1}
          adjustsFontSizeToFit
          bold
        >
          {ready ? `₵${formatValue(value, $.short)}` : '—'}
        </Text>
        {change && !!change.text && (
          <Text
            style={styles.number}
            type={change.color}
            align='center'
            size={11}
            lineHeight={14}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLabel={`较上次变化 ${change.text}`}
            bold
          >
            {change.text}
          </Text>
        )}
      </View>
    )
  }

  return (
    <>
      <Touchable
        style={styles.assets}
        disabled={!_loaded}
        onPress={$.toogleShort}
        accessibilityRole='button'
        accessibilityHint={toggleLabel}
      >
        {amount('总资产', $.total, currentTotal, lastTotal, true)}
        {amount('可用余额', balance, currentBalance, lastBalance)}
      </Touchable>
      <View style={styles.actions}>
        <MenuItem kind='search' title='人物搜索' pathname='TinygrailSearch' />
        <Touchable style={styles.action} disabled={!_loaded} onPress={$.toogleShort}>
          <Text style={styles.silver} size={12}>{toggleLabel}</Text>
        </Touchable>
        <Touchable style={styles.action} onPress={$.doTest} accessibilityRole='button'>
          <Iconfont name='md-calculate' size={16} color={styles.gold.color} />
          <Text style={styles.gold} size={12} bold>股息计算</Text>
        </Touchable>
      </View>
    </>
  )
}

export default observer(Assets)
