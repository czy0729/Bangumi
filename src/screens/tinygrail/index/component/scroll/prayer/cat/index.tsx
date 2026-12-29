/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿黑猫
 */
import { memo } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg'
import { stl } from '@utils'
import { useCat } from '../hooks'
import { styles } from '../styles'

import type { CatProps } from '../types'

const Stroke = Animated.createAnimatedComponent(Path)

function BlackCat(props: CatProps) {
  const {
    onLayout,
    position,
    profile,
    far,
    near,
    ink,
    tail,
    rim,
    spine,
    muzzle,
    front,
    body,
    face,
    ears,
    eyes,
    sideEye
  } = useCat(props)
  return (
    <View style={styles.track} onLayout={onLayout}>
      <Animated.View style={stl(styles.cat, position)}>
        <Animated.View style={stl(styles.profile, profile)}>
          <Svg width={48} height={30}>
            <G fill='none' strokeLinecap='round'>
              <Stroke animatedProps={far} stroke='#514360' strokeWidth={2.6} />
              <Stroke animatedProps={rim} stroke='#95829f' strokeWidth={4.2} />
              <Stroke animatedProps={tail} stroke='#100f20' strokeWidth={2.8} />
            </G>
          </Svg>
          <Animated.View style={stl(styles.sideLayer, spine)}>
            <Svg width={48} height={30}>
              <Path
                fill='#100f20'
                stroke='#a58ba8'
                strokeWidth={0.85}
                d='M12 18Q12 11 19 11Q26 12 29 9L34 10L34 16Q34 22 27 21Q22 19 18 22Q11 24 12 18Z'
              />
              <Path fill='#30263e' d='M13 17Q14 11 20 12L25 13Q16 12 13 17Z' />
              <Path stroke='#c17b95' strokeWidth={1.4} d='M28 12L34 16' />
              <Circle cx={33} cy={17} r={1.1} fill='#e8bb87' />
            </Svg>
          </Animated.View>
          <View style={styles.sideLayer}>
            <Svg width={48} height={30}>
              <Stroke
                animatedProps={near}
                fill='none'
                stroke='#766680'
                strokeWidth={3.6}
                strokeLinecap='round'
              />
              <Stroke
                animatedProps={ink}
                fill='none'
                stroke='#100f20'
                strokeWidth={2.5}
                strokeLinecap='round'
              />
            </Svg>
          </View>
          <Animated.View style={stl(styles.muzzle, muzzle)}>
            <Svg width={17} height={16}>
              <Path fill='#211b32' stroke='#987c9a' strokeWidth={0.7} d='M7 6L12 1L12 8Z' />
              <Path
                fill='#100f20'
                stroke='#b69bb2'
                strokeWidth={0.8}
                d='M2 7L2 1L7 5Q12 4 13 9L16 10Q15 15 8 14Q1 14 2 7Z'
              />
              <Path fill='#885572' d='M3 3L6 6L3 7Z' />
              <Path fill='#d097a3' d='M14 10H16L15 11Z' />
            </Svg>
            <Animated.View style={stl(styles.eyes, sideEye)}>
              <Svg width={16} height={4}>
                <Path fill='#f8d7a4' d='M9 0Q11 2 12 0Q11 5 9 0Z' />
              </Svg>
            </Animated.View>
          </Animated.View>
        </Animated.View>
        <Animated.View style={front}>
          <View style={styles.mask}>
            <Animated.View style={stl(styles.body, body)}>
              <Svg width={32} height={26}>
                <Path
                  d='M18 20Q29 25 28 17Q27 13 31 14'
                  fill='none'
                  stroke='#9981a0'
                  strokeWidth={3.6}
                  strokeLinecap='round'
                />
                <Path
                  d='M18 20Q29 25 28 17Q27 13 31 14'
                  fill='none'
                  stroke='#0b0c1c'
                  strokeWidth={2.6}
                  strokeLinecap='round'
                />
                <Path
                  d='M13 9Q5 21 11 22H21Q27 21 19 9Z'
                  fill='#0b0c1c'
                  stroke='#897397'
                  strokeWidth={0.8}
                />
                <Path stroke='#ad728a' strokeWidth={1.2} d='M11 13Q16 15 21 13' />
                <Circle cx={16} cy={15} r={1} fill='#d8b188' />
              </Svg>
            </Animated.View>
            <Animated.View style={stl(styles.face, face)}>
              <Animated.View style={stl(styles.ears, ears)}>
                <Svg width={16} height={8}>
                  <Path
                    d='M1 7L1 1L7 6M9 6L15 1V7'
                    fill='#0b0c1c'
                    stroke='#ac8aa2'
                    strokeWidth={0.8}
                  />
                </Svg>
              </Animated.View>
              <Svg width={16} height={15}>
                <Ellipse
                  cx={8}
                  cy={9}
                  rx={7.4}
                  ry={5}
                  fill='#0b0c1c'
                  stroke='#81708d'
                  strokeWidth={0.7}
                />
                <Path d='M7 11h2l-1 1Z' fill='#c895ad' />
              </Svg>
              <Animated.View style={stl(styles.eyes, eyes)}>
                <Svg width={16} height={4}>
                  <Path d='M4 1q1 3 2 0ZM10 1q1 3 2 0Z' fill='#f6cf91' />
                </Svg>
              </Animated.View>
            </Animated.View>
          </View>
          <View style={styles.paws}>
            <Svg width={14} height={6}>
              <Path
                d='M1 4V3a2.4 2.4 0 0 1 4.8 0v1Q3 6 1 4ZM8 4V3a2.4 2.4 0 0 1 4.8 0v1Q10 6 8 4Z'
                fill='#151324'
                stroke='#947991'
                strokeWidth={0.8}
              />
            </Svg>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export default memo(BlackCat)
