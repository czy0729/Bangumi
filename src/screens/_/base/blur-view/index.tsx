/*
 * @Author: czy0729
 * @Date: 2019-11-30 15:23:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 15:31:48
 */
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { BlurView as Surface } from '@components/blur-layer/surface'
import { BLURVIEW_TINT_DARK, BLURVIEW_TINT_LIGHT, Component } from '@components'
import { _ } from '@stores'

import type { Props as BlurViewProps } from './types'
export type { BlurViewProps }

/** 毛玻璃 */
export const BlurView = observer(
  ({ style, intensity = 100, enabled = true, fallbackStyle, children, ...other }: BlurViewProps) => {
    if (!enabled) {
      return (
        <Component id='base-blur-view'>
          <View style={[style, fallbackStyle]}>{children}</View>
        </Component>
      )
    }

    return (
      <Component id='base-blur-view'>
        <Surface
          style={style}
          fallbackStyle={fallbackStyle}
          tint={_.select(BLURVIEW_TINT_LIGHT, BLURVIEW_TINT_DARK)}
          intensity={intensity}
          {...other}
        >
          {children}
        </Surface>
      </Component>
    )
  }
)

export default BlurView
