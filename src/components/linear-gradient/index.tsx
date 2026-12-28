/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 全局线性渐变: 自动细分色标并在色相差较大时沿色相短路线插值
 */
import { forwardRef, memo } from 'react'
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient'
import { getGradientStops } from './utils'

import type { Ref } from 'react'
import type { LinearGradientRef, Props } from './types'
export type { LinearGradientRef, Props as LinearGradientProps }

/** 全局线性渐变 */
export const LinearGradient = memo(
  forwardRef(function LinearGradient(
    { colors, locations, hue = true, rawStops, ...other }: Props,
    ref: Ref<LinearGradientRef>
  ) {
    const stops = getGradientStops(colors, locations, hue, rawStops)

    return (
      <ExpoLinearGradient ref={ref} {...other} colors={stops.colors} locations={stops.locations} />
    )
  })
)

export default LinearGradient
