/*
 * @Author: czy0729
 * @Date: 2023-03-02 20:50:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { View } from 'react-native'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Button } from '@components'
import { CONFIG } from '@components/flip/ds'
import { _ } from '@stores'
import { feedback } from '@utils'
import { useFlipStyle } from './hooks'
import { getHeight, getSignature } from './utils'

import type { Props } from './types'

let feedbacked = false

function FlipBtn({ style, styleText, type, text, onAnimated }: Props) {
  const height = getHeight(style) ?? _.device(32, 44)

  const animate = true
  const activeRef = useSharedValue(0)
  const animatedRef = useRef(false)

  // 初始化 props
  const defaultProps = useMemo(
    () => ({
      style,
      styleText,
      type,
      text
    }),
    [style, styleText, text, type]
  )
  const [beforeProps, setBeforeProps] = useState(defaultProps)
  const [afterProps, setAfterProps] = useState(defaultProps)

  /** 同步 beforeProps */
  useEffect(() => {
    if (!animate) setBeforeProps(defaultProps)
  }, [animate, defaultProps])

  /** 动画触发 */
  useEffect(() => {
    if (!animate || animatedRef.current || activeRef.value) return

    if (getSignature(defaultProps) !== getSignature(beforeProps)) {
      animatedRef.current = true
      setAfterProps(defaultProps)

      setTimeout(() => {
        // 控制 feedback 只触发一次
        if (!feedbacked) {
          feedback()
          feedbacked = true
          setTimeout(() => {
            feedbacked = false
          }, CONFIG.duration)
        }

        activeRef.value = 1

        setTimeout(() => {
          onAnimated?.()
        }, CONFIG.duration)
      }, 240)
    }
  }, [animate, beforeProps, defaultProps, activeRef, onAnimated])

  const beforeStyleAnimated = useFlipStyle({ activeRef, isBefore: true, height })
  const afterStyleAnimated = useFlipStyle({ activeRef, isBefore: false, height })

  const space = 8
  const containerStyle = {
    height: height * 2 + space,
    paddingTop: space
  }
  const animatedViewStyle = { marginTop: -height }
  const placeholderStyle = { height }

  const { text: beforeText, ...beforeRest } = beforeProps
  const { text: afterText, ...afterRest } = afterProps

  return (
    <>
      <View style={containerStyle}>
        <Animated.View style={[animatedViewStyle, beforeStyleAnimated]}>
          <View style={placeholderStyle} />
          <Button size='sm' {...beforeRest} animate={false}>
            {beforeText}
          </Button>
        </Animated.View>

        <Animated.View style={[animatedViewStyle, afterStyleAnimated]}>
          <View style={placeholderStyle} />
          <Button size='sm' {...afterRest} animate={false}>
            {afterText}
          </Button>
        </Animated.View>
      </View>

      <View style={animatedViewStyle} />
    </>
  )
}

export default observer(FlipBtn)
