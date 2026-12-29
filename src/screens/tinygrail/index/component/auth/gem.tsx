/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:55:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:55:00
 *
 * 极简主题头像背后的宝石线框
 */
import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { useGemSheen } from './hooks'
import { memoStyles } from './styles'

import type { Props } from './types'

const Glint = Animated.createAnimatedComponent(Path)
const OUTLINE =
  'M60 150C28 150 10 129 10 98C10 70 32 37 60 37C88 37 110 70 110 98C110 129 92 150 60 150Z'
const STUDS = [
  [39, 48],
  [29, 59],
  [22, 73],
  [18, 89],
  [19, 104]
] as const

function Gem({ gemClock }: Required<Pick<Props, 'gemClock'>>) {
  const styles = memoStyles()
  const sheen = useGemSheen(gemClock)
  const ink = _.select('#708398', '#a4b3c6')
  return (
    <View style={styles.gem} pointerEvents='none' accessible={false}>
      <Svg width={120} height={174}>
        <G fill='none' stroke={ink} strokeWidth={1.15} strokeLinecap='round' strokeLinejoin='round'>
          <Path d={OUTLINE} strokeWidth={1.4} opacity={0.48} />
          <Glint d={OUTLINE} strokeDasharray={[20, 400]} animatedProps={sheen} />
          <G opacity={0.58}>
            <Circle cx={60} cy={4} r={1.7} />
            <Path d='M60 6C59 11 54 15 54 19C54 26 66 26 66 19C66 15 61 11 60 6Z' />
            <Path d='M60 13C59 15 57 17 57 19C57 23 63 23 63 19C63 17 61 15 60 13Z' />
            <Path d='M57 24Q56 30 51 34Q60 36 69 34Q64 30 63 24 M51 34Q47 36 50 39Q60 42 70 39Q73 36 69 34 M50 39L46 44Q54 43 60 49Q66 43 74 44L70 39' />
          </G>
          {[false, true].map(mirror => (
            <G key={String(mirror)} transform={mirror ? 'translate(120 0) scale(-1 1)' : undefined}>
              <Path d='M49 39C26 48 10 80 16 106 M46 44C27 56 17 84 23 111' opacity={0.4} />
              <G opacity={0.5} strokeWidth={0.95}>
                {STUDS.map(([cx, cy]) => (
                  <Circle key={cy} cx={cx} cy={cy} r={1.35} />
                ))}
              </G>
              <Path
                d='M52 123Q25 117 9 91C10 114 15 138 42 148 M9 97Q26 122 51 127'
                opacity={0.55}
              />
              <Path
                d='M16 107C19 126 26 128 28 119C34 136 44 141 51 128 M17 119Q26 138 32 128Q43 143 54 133'
                opacity={0.32}
              />
            </G>
          ))}
          <G opacity={0.56}>
            <Circle cx={60} cy={127} r={9} />
            <Circle cx={60} cy={127} r={6.6} strokeWidth={0.8} />
            <Path d='M60 121C59 124 56.5 126 56.5 129C56.5 134 63.5 134 63.5 129C63.5 126 61 124 60 121Z' />
            <Path d='M42 148Q35 153 41 158Q60 162 79 158Q85 153 78 148 M41 158Q39 162 31 165C29 172 91 172 89 165Q81 162 79 158' />
            <Path
              d='M31 165Q60 170 89 165 M46 150Q43 154 46 159 M53 151Q51 155 53 160 M60 151V160 M67 151Q69 155 67 160 M74 150Q77 154 74 159'
              opacity={0.62}
              strokeWidth={0.9}
            />
          </G>
        </G>
      </Svg>
    </View>
  )
}

export default observer(Gem)
