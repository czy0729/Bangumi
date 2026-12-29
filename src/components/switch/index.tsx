/*
 * @Author: czy0729
 * @Date: 2019-12-13 11:22:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 */
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { Component } from '../component'
import { useTrack } from './useTrack'
import { styles } from './styles'

import type { Props as SwitchProps } from './types'
export type { SwitchProps }

/** 开关 */
export const Switch = observer((props: SwitchProps) => {
  const { checked, disabled, busy, width, height, panHandlers, trackStyle, thumbStyle, activate } =
    useTrack({
      ...props,
      backgroundActive: props.backgroundActive ?? _.colorSuccess,
      backgroundInactive: props.backgroundInactive ?? _.select('#e9e9ea', '#39393d')
    })
  const inset = Math.max(0, (44 - height) / 2)
  return (
    <Component id='component-switch'>
      <Animated.View
        {...panHandlers}
        style={stl(
          styles.container,
          { width, height, borderRadius: height / 2 },
          trackStyle,
          props.style,
          disabled && styles.disabled
        )}
        hitSlop={{ top: inset, bottom: inset, left: 0, right: 0 }}
        testID={props.testID}
        accessible
        accessibilityRole='switch'
        accessibilityLabel={props.accessibilityLabel}
        accessibilityHint={props.accessibilityHint}
        accessibilityState={{ checked, disabled, busy }}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={activate}
      >
        <Animated.View style={stl(styles.thumb, thumbStyle, props.circleStyle)} />
      </Animated.View>
    </Component>
  )
})

export default Switch
