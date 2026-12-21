/*
 * @Author: czy0729
 * @Date: 2024-03-07 06:57:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 献祭与出售滑块
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { useStore } from '@stores'
import { formatNumber } from '@utils'
import GrailSlider, { canSlide, SliderValue } from '@tinygrail/ui/slider'
import { SLIDER_CAPTION } from '@tinygrail/ui'
import { toolPalette } from '../../../ds'
import { memoStyles } from './styles'

import type { Ctx } from '../../../types'

function Slider() {
  const { $ } = useStore<Ctx>()
  const { amount } = $.userLogs
  const max = Math.floor(amount || 0)
  const canFill = canSlide(max)
  const styles = memoStyles()
  return (
    <>
      <GrailSlider
        label={$.state.isSale ? '出售数量' : '献祭数量'}
        value={$.state.amount}
        max={max}
        color={toolPalette('献祭')[1]}
        onChange={$.changeAmount}
      />
      <View style={styles.between}>
        <Text style={styles.secondary} {...SLIDER_CAPTION}>
          当前持有
        </Text>
        <Touchable
          style={styles.link}
          accessibilityLabel={canFill ? `填入全部 ${formatNumber(max, 0)} 股` : '当前持有 0 股'}
          disabled={!canFill}
          onPress={() => $.changeAmount(amount)}
        >
          <SliderValue max={max}>{formatNumber(max, 0)} 股</SliderValue>
        </Touchable>
      </View>
    </>
  )
}

export default observer(Slider)