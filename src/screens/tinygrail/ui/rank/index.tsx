/*
 * @Author: czy0729
 * @Date: 2021-03-06 04:57:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:16:00
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { GEMS, RANK_LINE_HEIGHT } from './ds'
import { BADGE } from '../theme'
import { memoStyles } from './styles'

import type { Props } from './types'

function Rank({ style, size = BADGE.size, lineHeight, value }: Props) {
  if (!value) return null

  const styles = memoStyles()
  const rank = Number(value)
  const gem = GEMS[rank - 1]
  const side = Math.max(BADGE.minWidth, size + 7)
  const height = lineHeight ?? RANK_LINE_HEIGHT
  if (gem && size >= BADGE.size && !style) {
    return (
      <View style={stl(styles.gem, { width: side, height: side })}>
        <Svg
          style={styles.facets}
          width={side}
          height={side}
          viewBox='0 0 16 16'
          pointerEvents='none'
        >
          <Path d='M5 0H11L16 5V11L11 16H5L0 11V5Z' fill={gem.edge} />
          <Path d='M5 0H11L10 3H6Z M0 5L5 0 3 6 0 11Z' fill={gem.light} />
          <Path d='M5 16L6 13H10L11 16Z M16 5V11L11 16 13 10Z' fill={gem.shade} />
          <Path d='M6 3H10L13 6V10L10 13H6L3 10V6Z' fill={gem.face} />
        </Svg>
        <Text
          style={stl(styles.place, { color: gem.ink })}
          size={size}
          lineHeight={height}
          bold
          align='center'
        >
          {value}
        </Text>
      </View>
    )
  }

  return (
    <Text
      style={stl(
        styles.rank,
        { minWidth: side },
        gem && lineHeight != null && { paddingHorizontal: 0 },
        rank <= 500 && styles.gold,
        style
      )}
      size={size}
      lineHeight={height}
      bold
      align='center'
    >
      {value}
    </Text>
  )
}

export default observer(Rank)
