/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * Touchable V2
 */
import { memo } from 'react'
import TouchableWithoutFeedback from '../touchable/touchable-without-feedback'
import { defaultHitSlop } from '../touchable/utils'
import { usePress } from './hooks'
import TouchableOpacity from './opacity'

import type { Props } from '../touchable/types'

function Touchable({
  withoutFeedback,
  delay = true,
  hitSlop = defaultHitSlop,
  delayPressIn = 0,
  delayPressOut = 0,
  onPress,
  onPressIn,
  onPressOut,
  highlight,
  ripple,
  animate,
  scale,
  ...other
}: Props) {
  const { handlePress, handlePressIn, handlePressOut, handleTouchStart, handleTouchMove } =
    usePress(onPress, delay, onPressIn, onPressOut)
  const Feedback = withoutFeedback ? TouchableWithoutFeedback : TouchableOpacity

  return (
    <Feedback
      {...other}
      hitSlop={hitSlop}
      delayPressIn={delayPressIn}
      delayPressOut={delayPressOut}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    />
  )
}

export default memo(Touchable)
