/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:57:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:00:00
 *
 * 献祭与出售滑块
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber } from '@utils'
import GrailSlider from '@tinygrail/ui/slider'
import { toolPalette } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Slider() {
  const { $ } = useStore<Ctx>()
  const { amount } = $.userLogs
  const max = Math.floor(amount || 0)
  const styles = memoStyles()
  return (
    <View style={styles.slider}>
      <View style={styles.fill}>
        <GrailSlider
          label={$.state.isSale ? '出售数量' : '献祭数量'}
          value={$.state.amount}
          max={max}
          color={toolPalette('献祭')[1]}
          onChange={$.changeAmount}
        />
      </View>
      <Touchable style={styles.link} disabled={!max} onPress={() => $.changeAmount(amount)}>
        <Text style={styles.accent} size={12} bold>
          最大 {formatNumber(max, 0)} 股
        </Text>
      </Touchable>
    </View>
  )
}

export default observer(Slider)