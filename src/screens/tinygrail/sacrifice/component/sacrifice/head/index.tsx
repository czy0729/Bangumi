/*
 * @Author: czy0729
 * @Date: 2024-03-07 16:33:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 献祭与出售切换
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber, stl } from '@utils'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

const MODES = ['献祭', '出售'] as const

function Head() {
  const { $ } = useStore<Ctx>()
  const { isSale, amount } = $.state
  const remaining = Number($.userLogs.amount || 0) - amount
  const styles = memoStyles()
  return (
    <>
      <View style={styles.modes}>
        {MODES.map(label => {
          const active = (label === '出售') === !!isSale
          return (
            <Touchable
              key={label}
              style={stl(styles.mode, active && styles.selected)}
              accessibilityRole='radio'
              accessibilityState={{ checked: active }}
              onPress={() => {
                if (!active) $.switchIsSale()
              }}
            >
              <Text
                style={active ? styles.accent : styles.secondary}
                type='tinygrailPlain'
                size={14}
                bold={active}
              >
                {label}
              </Text>
            </Touchable>
          )
        })}
      </View>
      <View style={styles.between}>
        <Text style={styles.secondary} size={12}>
          {isSale ? '出售给英灵殿获得现金' : '转化为固定资产并获得现金道具'}
        </Text>
        <Text style={remaining < 0 ? styles.accent : styles.secondary} size={12}>
          {remaining < 0 ? '持股不足' : `剩余 ${formatNumber(remaining, 0)} 股`}
        </Text>
      </View>
    </>
  )
}

export default observer(Head)