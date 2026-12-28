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
  highlight,
  ripple,
  animate,
  scale,
  ...other
}: Props) {
  const handlePress = usePress(onPress, delay)
  const Feedback = withoutFeedback ? TouchableWithoutFeedback : TouchableOpacity

  return (
    <Feedback
      {...other}
      hitSlop={hitSlop}
      delayPressIn={delayPressIn}
      delayPressOut={delayPressOut}
      onPress={handlePress}
    />
  )
}

export default memo(Touchable)
