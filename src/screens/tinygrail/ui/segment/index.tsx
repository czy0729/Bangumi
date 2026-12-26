/*
 * @Author: czy0729
 * @Date: 2026-12-26 05:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 06:10:00
 *
 * 凹槽分段切换 (源于资产重组献祭/出售模式切换, 提供工具栏 mini 尺寸)
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Text, Touchable } from '@components'
import { stl } from '@utils'
import { DEFAULT_FONT_SIZE, MINI_FONT_SIZE } from './ds'
import { memoStyles } from './styles'

import type { Props } from './types'

function GrailSegment({ options, value, activeColor, onChange, size = 'default', style }: Props) {
  const styles = memoStyles()
  const selectedText = activeColor ? { color: activeColor } : styles.accent
  const isMini = size === 'mini'
  const fontSize = isMini ? MINI_FONT_SIZE : DEFAULT_FONT_SIZE

  return (
    <View style={stl(styles.modes, isMini && styles.modesMini, style)}>
      {options.map(option => {
        const active = option === value
        return (
          <Touchable
            key={option}
            style={stl(
              styles.mode,
              isMini && styles.modeMini,
              active && styles.selected,
              isMini && active && styles.selectedMini
            )}
            accessibilityRole='radio'
            accessibilityState={{ checked: active }}
            onPress={() => {
              if (!active) onChange(option)
            }}
          >
            <Text
              style={active ? selectedText : styles.secondary}
              type='tinygrailPlain'
              size={fontSize}
              bold={active}
              numberOfLines={1}
            >
              {option}
            </Text>
          </Touchable>
        )
      })}
    </View>
  )
}

export default observer(GrailSegment)
