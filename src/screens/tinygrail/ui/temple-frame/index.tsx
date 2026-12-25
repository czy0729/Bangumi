/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:16:51
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 09:50:00
 *
 * 圣殿外框
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { LinearGradient, Text } from '@components'
import { stl } from '@utils'
import { METALS } from './ds'
import { TONE_METALS, frameGradient } from './utils'
import { memoStyles } from './styles'

import type { FrameProps } from './types'

function TempleFrame({ level, refine, tone, children }: FrameProps) {
  const styles = memoStyles()
  const platinum = refine >= 25
  const metal = tone
    ? TONE_METALS[tone]
    : platinum
      ? METALS.pearl
      : level >= 3
        ? METALS.violet
        : level === 2
          ? METALS.gold
          : METALS.silver
  const { edge, enamel, ink } = metal
  return (
    <LinearGradient
      style={styles.frame}
      colors={frameGradient(metal)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      hue={false}
    >
      <View style={styles.inset}>
        {children}
        {!!refine &&
          (platinum ? (
            <LinearGradient
              style={stl(styles.refine, { borderColor: edge })}
              colors={frameGradient(metal)}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              hue={false}
              pointerEvents='none'
            >
              <Text style={stl(styles.number, { color: ink })} size={11} lineHeight={14} bold>
                +{refine}
              </Text>
            </LinearGradient>
          ) : (
            <View
              style={stl(styles.refine, { backgroundColor: enamel, borderColor: edge })}
              pointerEvents='none'
            >
              <Text style={stl(styles.number, { color: ink })} size={11} lineHeight={14} bold>
                +{refine}
              </Text>
            </View>
          ))}
      </View>
    </LinearGradient>
  )
}

export default observer(TempleFrame)
