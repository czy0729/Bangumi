/*
 * @Author: czy0729
 * @Date: 2021-09-26 07:16:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:17:13
 */
import { useEffect, useMemo, useRef } from 'react'
import { Animated } from 'react-native'
import { observer } from 'mobx-react'
import { Component, Iconfont } from '@components'
import { _ } from '@stores'
import { USE_NATIVE_DRIVER } from '@constants'

import type { Props as IconExpandProps } from './types'
export type { IconExpandProps }

export const IconExpand = observer(({ style, expand = false, color }: IconExpandProps) => {
  const rotateRef = useRef<Animated.Value | null>(null)
  if (!rotateRef.current) rotateRef.current = new Animated.Value(expand ? 1 : 0)

  const rotate = rotateRef.current
  const styles = useMemo(
    () => [
      style,
      {
        transform: [
          {
            rotate: rotate.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '90deg']
            })
          }
        ]
      }
    ],
    [rotate, style]
  )

  useEffect(() => {
    requestAnimationFrame(() =>
      Animated.timing(rotate, {
        toValue: expand ? 1 : 0,
        duration: 160,
        useNativeDriver: USE_NATIVE_DRIVER
      }).start()
    )
  }, [expand, rotate])

  return (
    <Component id='icon-expand'>
      <Animated.View style={styles}>
        <Iconfont name='md-navigate-next' size={22} color={color || _.colorIcon} />
      </Animated.View>
    </Component>
  )
})

export default IconExpand
