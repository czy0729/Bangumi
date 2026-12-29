/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 极简主题双层缎带
 */
import { observer } from 'mobx-react'
import Animated from 'react-native-reanimated'
import Svg, { Defs, LinearGradient as Sky, Path, Stop } from 'react-native-svg'
import { stl } from '@utils'
import { useFrame, useRibbon } from '../hooks'
import { heroAccent } from '../styles'
import { styles } from './styles'

import type { Props } from './types'

function Ribbons({ clock }: Props) {
  const color = heroAccent()
  const frame = useFrame(clock, 50)
  const upper = useRibbon(frame, 9000)
  const lower = useRibbon(frame, 12000)
  return (
    <>
      {[upper, lower].map((motion, index) => (
        <Animated.View
          key={index}
          style={stl(styles.ribbon, motion)}
          renderToHardwareTextureAndroid
        >
          <Svg width='100%' height='100%' viewBox='0 92 432 144' preserveAspectRatio='none'>
            <Defs>
              <Sky id={`minimalArc${index}`} x1='0' y1='0' x2='100%' y2='0'>
                <Stop offset='0' stopColor={color} stopOpacity={0.28} />
                <Stop offset='0.32' stopColor={color} stopOpacity={0} />
                <Stop offset='0.68' stopColor={color} stopOpacity={0} />
                <Stop offset='1' stopColor={color} stopOpacity={0.28} />
              </Sky>
            </Defs>
            <Path
              d={
                index
                  ? 'M0 228Q92 206 145 112 M287 112Q340 206 432 228'
                  : 'M0 210Q86 197 145 102 M287 102Q346 197 432 210'
              }
              fill='none'
              stroke={`url(#minimalArc${index})`}
              strokeWidth={0.9}
              opacity={index ? 0.48 : 1}
            />
          </Svg>
        </Animated.View>
      ))}
    </>
  )
}

export default observer(Ribbons)
