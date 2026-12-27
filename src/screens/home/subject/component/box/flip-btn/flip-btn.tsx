/*
 * @Author: czy0729
 * @Date: 2023-03-01 01:56:05
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 17:00:00
 *
 * 条目收藏状态与评分翻面
 */
import { useLayoutEffect, useState } from 'react'
import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { useFlipMotion } from '@_/base/manage-modal/submit/hooks'
import { getFlipColors } from '@_/base/manage-modal/submit/styles'
import Btns from './btns'
import { styles } from './styles'

import type { FlipBtnProps } from './types'

function FlipBtn({ animate, btnText, rating, privacy, last, onAnimated, onPress }: FlipBtnProps) {
  const [before, setBefore] = useState({ btnText, rating, privacy, last })
  const changed =
    before.btnText !== btnText ||
    before.rating !== rating ||
    before.privacy !== privacy ||
    before.last !== last
  useLayoutEffect(() => {
    if (!animate && changed) setBefore({ btnText, rating, privacy, last })
  }, [animate, changed, btnText, rating, privacy, last])

  const flipping = animate && changed
  const result = getFlipColors(btnText)
  const initial = flipping ? getFlipColors(before.btnText) : result
  const { handlePressIn, handlePressOut, handlePress, shellStyle, beforeStyle, resultStyle } =
    useFlipMotion(initial.color, result.color, flipping, onAnimated, onPress)

  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={[btnText, last, privacy == 1 && '私密', rating && `${rating}分`]
        .filter(Boolean)
        .join('，')}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
    >
      <Animated.View style={[styles.container, shellStyle]}>
        {flipping && (
          <Animated.View style={[styles.face, beforeStyle]}>
            <Btns {...before} ink={initial.ink} />
          </Animated.View>
        )}
        <Animated.View style={flipping ? [styles.face, resultStyle] : styles.face}>
          <Btns btnText={btnText} rating={rating} privacy={privacy} last={last} ink={result.ink} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  )
}

export default observer(FlipBtn)
