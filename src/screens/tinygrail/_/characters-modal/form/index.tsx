/*
 * @Author: czy0729
 * @Date: 2025-05-02 20:16:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 21:00:00
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { formatNumber } from '@utils'
import { Text, Touchable } from '@components'
import GrailSlider from '@tinygrail/ui/slider'
import { memoStyles } from './styles'

import type { Props } from './types'

function BottomForm({
  amount = 0,
  maxAmount = 0,
  ratioText,
  ratioWarning,
  isDownSacrifices,
  onChangeAmount
}: Props) {
  const styles = memoStyles()
  const sliderMin = maxAmount > 1 ? 1 : 0
  const current = maxAmount > 0 ? Math.min(maxAmount, Math.max(sliderMin, amount)) : 0

  const handleSlider = (value: number) => {
    onChangeAmount?.(Math.min(maxAmount, Math.max(sliderMin, Math.round(value))))
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label} size={12} lineHeight={16} numberOfLines={1}>
        消耗
      </Text>
      <Text
        style={current ? (isDownSacrifices ? styles.danger : styles.current) : styles.muted}
        size={12}
        lineHeight={16}
        bold
        numberOfLines={1}
      >
        {formatNumber(current, 0)}
      </Text>
      <View style={styles.slider}>
        <GrailSlider
          label='消耗'
          value={current}
          min={sliderMin}
          max={maxAmount}
          color={_.colorAsk}
          onChange={handleSlider}
        />
      </View>
      <Touchable
        style={styles.max}
        disabled={maxAmount <= 0}
        accessibilityLabel={`填入最大 ${formatNumber(maxAmount, 0)} 活股`}
        onPress={() => {
          if (maxAmount > 0) onChangeAmount?.(maxAmount)
        }}
      >
        <View style={styles.maxContent}>
          <Text style={styles.maxText} size={12} lineHeight={15} bold numberOfLines={1}>
            {formatNumber(maxAmount, 0)}
          </Text>
          {!!ratioText && (
            <Text
              style={ratioWarning ? styles.maxRatioWarning : styles.maxRatio}
              size={9}
              lineHeight={11}
              numberOfLines={1}
            >
              {ratioText}
            </Text>
          )}
        </View>
      </Touchable>
    </View>
  )
}

export default observer(BottomForm)
