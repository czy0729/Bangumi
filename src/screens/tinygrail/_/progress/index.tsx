/*
 * @Author: czy0729
 * @Date: 2024-03-03 07:03:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 00:36:40
 */
import { useState } from 'react'
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { Text } from '@components'
import { stl } from '@utils'
import { MARK } from './ds'
import { getProgressState } from './utils'
import { memoStyles } from './styles'

import type { Props } from './types'

function Progress({
  style,
  size = 'md',
  assets,
  sacrifices,
  refine = 0,
  star,
  onHero,
  action
}: Props) {
  const styles = memoStyles()
  const [railWidth, setRailWidth] = useState(0)
  const { state, percent, compact, text, textSize, height, shattered, cracked } = getProgressState({
    size,
    assets,
    sacrifices,
    refine
  })
  const color = styles[state].backgroundColor
  const facet = { fill: styles.facet.color, fillOpacity: styles.facet.opacity }
  const half = height / 2
  const maxWidth = railWidth > 0 && percent < 1 ? railWidth - height : undefined
  let crack = shattered || cracked ? MARK.crack : ''
  if (shattered) crack += MARK.split
  if (state === 'danger') crack += MARK.extension
  return (
    <View style={stl(styles.progress, compact && styles.progressXs, style)}>
      <View style={styles.head}>
        {!!action && <View style={styles.actionPad} />}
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
        {!!action && <View style={styles.action}>{action}</View>}
      </View>
      <View style={stl(styles.track, compact && styles.trackXs)} pointerEvents='none'>
        {star && !compact && (
          <Svg width={9} height={9} viewBox='0 0 12 12'>
            <Path d={MARK.star} fill={color} />
            <Path d={MARK.starFacet} {...facet} />
          </Svg>
        )}
        <View
          style={stl(styles.rail, { height })}
          onLayout={event => setRailWidth(event.nativeEvent.layout.width)}
        >
          <View style={stl(styles.slot, { marginLeft: half })}>
            {!!crack && (
              <Svg width='100%' height={height} viewBox='0 0 100 4' preserveAspectRatio='none'>
                <Path d={crack} fill={styles.crack.color} fillOpacity={shattered ? 0.5 : 0.38} />
              </Svg>
            )}
          </View>
          <Svg width={half} height={height} viewBox='0 0 2 4'>
            <Path d={MARK.right} fill={styles.slot.backgroundColor} />
          </Svg>
          <View
            style={stl(styles.fill, {
              width: `${percent * 100}%` as const,
              minWidth: height,
              maxWidth
            })}
          >
            <Svg width={half} height={height} viewBox='0 0 2 4'>
              <Path d={MARK.left} fill={color} />
              <Path d={MARK.leftFacet} {...facet} />
            </Svg>
            <View style={stl(styles.body, styles[state])}>
              <Svg width='100%' height={height} viewBox='0 0 100 4' preserveAspectRatio='none'>
                <Path d={MARK.bodyFacet} {...facet} />
              </Svg>
            </View>
            <Svg width={half} height={height} viewBox='0 0 2 4'>
              <Path d={MARK.right} fill={color} />
              <Path d={MARK.rightFacet} {...facet} />
            </Svg>
          </View>
        </View>
      </View>
    </View>
  )
}

export default observer(Progress)
