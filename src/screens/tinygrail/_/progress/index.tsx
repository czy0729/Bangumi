/*
 * @Author: czy0729
 * @Date: 2024-03-03 07:03:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 */
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { getProgressState } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Progress({ style, size = 'md', assets, sacrifices, refine = 0, star, onHero }: Props) {
  const styles = memoStyles()
  const { state, percent, compact, text, textSize, height } = getProgressState({
    size,
    assets,
    sacrifices,
    refine
  })
  const fill = styles[state]
  const mark = star ? 'M6 0 8 4 12 6 8 8 6 12 4 8 0 6 4 4Z' : ''
  return (
    <View style={stl(styles.progress, compact && styles.progressXs, style)}>
      <Text
        style={stl(styles.text, onHero && styles.heroText)}
        type='tinygrailPlain'
        size={textSize}
        lineHeight={compact ? 10 : 14}
        align={onHero ? 'left' : 'center'}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {text}
      </Text>
      <View style={stl(styles.track, compact && styles.trackXs)} pointerEvents='none'>
        {!!mark && !compact && (
          <Svg width={9} height={9} viewBox='0 0 12 12'>
            <Path d={mark} fill={fill.backgroundColor} />
          </Svg>
        )}
        <View style={stl(styles.rail, { height })}>
          <View style={stl(styles.fill, fill, { width: `${percent * 100}%` as const })} />
        </View>
      </View>
    </View>
  )
}

export default observer(Progress)
