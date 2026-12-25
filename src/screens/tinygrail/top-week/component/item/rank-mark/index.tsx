/*
 * @Author: czy0729
 * @Date: 2026-12-25 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 13:00:00
 *
 * 名次水印: 渐变色与外框同色
 */
import MaskedViewBase from '@react-native-masked-view/masked-view'
import { observer } from 'mobx-react'
import { LinearGradient, Text, Touchable } from '@components'
import { alert, stl, titleCase } from '@utils'
import { toneGradient } from '@tinygrail/ui'
import { getRankFrameTone, getRankRewardMessage } from '../../../utils'
import { GRADIENT_END, GRADIENT_END_RAINBOW, RAINBOW_MARK } from './ds'
import { memoStyles } from './styles'

import type { ComponentType, ReactElement, ReactNode } from 'react'
import type { ViewProps } from 'react-native'
import type { Props } from './types'

type MaskedViewProps = ViewProps & {
  maskElement: ReactElement
  children?: ReactNode
}

const MaskedView = MaskedViewBase as unknown as ComponentType<MaskedViewProps>

function RankMark({ rank, size }: Props) {
  const styles = memoStyles()
  const tone = getRankFrameTone(rank)
  const colors = tone === 'rainbow' ? RAINBOW_MARK : toneGradient(tone)
  const text = `${rank} `
  const textStyle = stl(styles.text, styles[`text${titleCase(size)}`])

  return (
    <Touchable
      style={stl(styles.rank, rank >= 4 && styles.rankShift)}
      withoutFeedback
      onPress={() => {
        alert(getRankRewardMessage(rank), `RANK ${rank}`)
      }}
    >
      <MaskedView
        maskElement={<Text overrideStyle={stl(textStyle, { color: colors[0] })}>{text}</Text>}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={tone === 'rainbow' ? GRADIENT_END_RAINBOW : GRADIENT_END}
          hue={false}
        >
          <Text overrideStyle={stl(textStyle, styles.hidden)}>{text}</Text>
        </LinearGradient>
      </MaskedView>
    </Touchable>
  )
}

export default observer(RankMark)
