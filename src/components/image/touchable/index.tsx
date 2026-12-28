/*
 * @Author: czy0729
 * @Date: 2026-09-06 19:16:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 图片、骨架屏与独立触摸层
 */
import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { observer } from 'mobx-react'
import { systemStore } from '@stores'
import useStableFn from '@utils/hooks/useStableFn'
import { Component } from '../../component'
import { Touchable } from '../../touchable'
import { ACTIVE_OPACITY } from '../../touchable/ds'

import type { Props } from './types'

/** 直接读取 systemStore.dev (dev 模式无交互也包 Touchable 供长按调试), 按规范用 observer */
function ImageTouchable({
  containerStyle,
  delay,
  scale,
  withoutFeedback,
  onPress,
  onLongPress,
  skeleton,
  children
}: Props) {
  const [pressed, setPressed] = useState(false)
  const interactive = systemStore.dev || !!onPress || !!onLongPress
  const feedback = interactive && !withoutFeedback
  const handlePressIn = useStableFn(() => setPressed(true))
  const handlePressOut = useStableFn(() => setPressed(false))

  return (
    <Component
      id='component-image'
      style={feedback && pressed ? [containerStyle, { opacity: ACTIVE_OPACITY }] : containerStyle}
    >
      {children}
      {skeleton}
      {interactive && (
        <Touchable
          style={StyleSheet.absoluteFill}
          delay={delay}
          scale={scale}
          withoutFeedback
          onPressIn={feedback ? handlePressIn : undefined}
          onPressOut={handlePressOut}
          onPress={onPress}
          onLongPress={onLongPress}
        />
      )}
    </Component>
  )
}

export default observer(ImageTouchable)
