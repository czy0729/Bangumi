/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 01:50:00
 *
 * 提交按钮
 */
import { ActivityIndicator } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { LinearGradient, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { ENAMEL_GRADIENT, SEAL_COLOR } from '../theme'
import { memoStyles } from './styles'

import type { SubmitProps } from './types'

function GrailSubmit({
  title,
  direction,
  loading,
  showIcon = true,
  tone = 'gold',
  style,
  onPress
}: SubmitProps) {
  const styles = memoStyles()
  const isGreen = tone === 'green'
  const showSeal = !isGreen && showIcon
  if (direction) {
    return (
      <Touchable
        style={stl(styles.trade, direction === 'bid' ? styles.bid : styles.ask, style)}
        accessibilityRole='button'
        accessibilityLabel={title}
        accessibilityState={{ busy: !!loading }}
        disabled={loading}
        onPress={onPress}
      >
        {loading && <ActivityIndicator color={styles.tradeInk.color} />}
        <Text style={styles.tradeInk} size={14} align='center' bold>
          {title}
        </Text>
      </Touchable>
    )
  }
  return (
    <Touchable
      style={stl(styles.submit, isGreen && styles.green, style)}
      accessibilityRole='button'
      accessibilityLabel={title}
      accessibilityState={{ busy: !!loading }}
      disabled={loading}
      onPress={onPress}
    >
      {!isGreen && (
        <LinearGradient
          style={styles.enamel}
          pointerEvents='none'
          colors={_.isDark ? ENAMEL_GRADIENT.dark : ENAMEL_GRADIENT.light}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          hue={false}
        />
      )}
      {loading ? (
        <ActivityIndicator color={isGreen ? styles.greenInk.color : styles.ink.color} />
      ) : (
        showSeal && (
          <Svg width={18} height={18} viewBox='0 0 24 24' pointerEvents='none'>
            <Circle cx={12} cy={12} r={9} fill='none' stroke={SEAL_COLOR.ink} strokeWidth={1.3} />
            <Path d='M12 0 15 9 24 12 15 15 12 24 9 15 0 12 9 9Z' fill={SEAL_COLOR.ink} />
            <Path d='M12 7 15 12 12 17 9 12Z' fill={SEAL_COLOR.light} />
          </Svg>
        )
      )}
      <Text style={isGreen ? styles.greenInk : styles.ink} size={15} align='center' bold>
        {title}
      </Text>
    </Touchable>
  )
}

export default observer(GrailSubmit)
