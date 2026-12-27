/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 *
 * 经典全屏烟花
 */
import { Fragment } from 'react'
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop
} from 'react-native-svg'
import { ASCENT, GOLD } from '../ds'
import { useSvgFireworks } from './hooks'
import { BLOOM, DURATION, LIGHT, SPARKS } from './ds'
import { styles } from './styles'

import type { FlareProps, Props } from './types'

function Comet({ id }: Pick<FlareProps, 'id'>) {
  return (
    <Svg width={36} height={128} viewBox='0 0 36 128'>
      <Defs>
        <LinearGradient id={id} x1='0%' y1='0%' x2='0%' y2='100%'>
          <Stop offset='0' stopColor={LIGHT} />
          <Stop offset='0.23' stopColor={GOLD} stopOpacity={0.8} />
          <Stop offset='1' stopColor={GOLD} stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id={`${id}Hot`}>
          <Stop offset='0' stopColor={LIGHT} />
          <Stop offset='0.24' stopColor={GOLD} stopOpacity={0.5} />
          <Stop offset='1' stopColor={GOLD} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d='M16 18Q18 63 18 126Q19 64 20 18Z' fill={`url(#${id})`} />
      <Path
        d='M16 32l-1 5m5 7 1 3m-6 7v2m5 3 2 5m-6 9v3m5 9v2m-7 10v2'
        stroke={GOLD}
        strokeLinecap='round'
        opacity={0.65}
      />
      <Circle cx={18} cy={18} r={18} fill={`url(#${id}Hot)`} />
      <Circle cx={18} cy={18} r={1.8} fill={LIGHT} />
    </Svg>
  )
}

function Flare({ id, color, edge }: FlareProps) {
  return (
    <Svg width={edge} height={edge} viewBox='-100 -100 200 200'>
      <Defs>
        <RadialGradient id={id}>
          <Stop offset='0' stopColor={LIGHT} />
          <Stop offset='0.065' stopColor={LIGHT} stopOpacity={0.96} />
          <Stop offset='0.19' stopColor={color} stopOpacity={0.58} />
          <Stop offset='0.46' stopColor={color} stopOpacity={0.17} />
          <Stop offset='1' stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle r={78} fill={`url(#${id})`} />
      <Ellipse rx={98} ry={4} fill={`url(#${id})`} />
      <G rotation={-12}>
        <Ellipse rx={62} ry={1.2} fill={`url(#${id})`} />
        <Ellipse rx={1.2} ry={54} fill={`url(#${id})`} />
        <Path d='M-45 0L-2 -1L0 -36L2 -1L45 0L2 1L0 36L-2 1Z' fill={LIGHT} opacity={0.88} />
      </G>
      <G rotation={33}>
        <Ellipse rx={36} ry={1} fill={`url(#${id})`} />
        <Ellipse rx={1} ry={36} fill={`url(#${id})`} />
      </G>
      <Circle r={5} fill={LIGHT} />
    </Svg>
  )
}

export default function SvgFireworks({ onFinish, skyOpacity = 0.6 }: Props) {
  const { clock, bursts } = useSvgFireworks(onFinish)
  const { width, height, scale } = useWindowDimensions()
  const tween = (inputRange: number[], outputRange: number[]) =>
    clock.interpolate({ inputRange, outputRange, extrapolate: 'clamp' })

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      <Animated.View
        style={[
          styles.sky,
          { opacity: tween([0, ASCENT, DURATION - 1600, DURATION], [0, skyOpacity, skyOpacity, 0]) }
        ]}
      />
      {bursts.map(({ x, y, size, color, light, delay, angles }, burst) => {
        const diameter = Math.min(width, height) * size
        // Android 的 SVG 图层各自缓存位图，单层限制为 448 像素。
        const edge = Math.min(diameter, 448 / scale)
        const left = width * x
        const top = height * y
        const box = {
          left: left - edge / 2,
          top: top - edge / 2,
          width: edge,
          height: edge,
          transform: [{ scale: diameter / edge }]
        }
        const start = delay + ASCENT
        const distance = height - top
        const tilt = (x - 0.5) * 0.32
        const rise = [delay, delay + 340, delay + 740, start]
        return (
          <Fragment key={delay}>
            <Animated.View
              style={[
                styles.trail,
                {
                  left,
                  top,
                  opacity: tween([delay, delay + 120, start - 90, start + 60], [0, 1, 0.85, 0]),
                  transform: [
                    {
                      translateX: tween(rise, [
                        -distance * tilt,
                        -distance * tilt * 0.49,
                        -distance * tilt * 0.13,
                        0
                      ])
                    },
                    { translateY: tween(rise, [distance, distance * 0.49, distance * 0.13, 0]) },
                    { rotate: `${tilt}rad` }
                  ]
                }
              ]}
            >
              <Comet id={`comet${burst}`} />
            </Animated.View>
            <View style={[styles.layer, box]}>
              {SPARKS.map(({ heads, trails, dust, glints, offset, reach, fall, life }, index) => {
                const at = start + offset
                const end = start + BLOOM * life
                const tint = index % 2 ? light : color
                return (
                  <Animated.View
                    key={offset}
                    style={[
                      StyleSheet.absoluteFill,
                      {
                        opacity: tween(
                          [at, at + 110, at + 600, end - 620, end],
                          [0, 1, 0.96, 0.54, 0]
                        ),
                        transform: [
                          { translateX: tween([at, end], [0, edge * (0.028 - index * 0.013)]) },
                          {
                            translateY: tween(
                              [at, at + 540, at + 1100, end],
                              [0, edge * 0.008, edge * 0.04, edge * fall]
                            )
                          },
                          {
                            scale: tween(
                              [at, at + 180, at + 470, at + 940, at + 1440, end],
                              [0.015, reach * 0.33, reach * 0.62, reach * 0.84, reach * 0.94, reach]
                            )
                          },
                          { rotate: `${angles[index]}deg` }
                        ]
                      }
                    ]}
                  >
                    <Animated.View
                      style={[
                        StyleSheet.absoluteFill,
                        { opacity: tween([at, at + 380, at + 1120], [1, 0.82, 0]) }
                      ]}
                    >
                      <Svg width={edge} height={edge} viewBox='-100 -100 200 200'>
                        <Path
                          d={trails}
                          stroke={tint}
                          strokeWidth={2.8}
                          opacity={0.15}
                          fill='none'
                        />
                        <Path d={trails} stroke={tint} strokeWidth={0.72} fill='none' />
                      </Svg>
                    </Animated.View>
                    <Svg width={edge} height={edge} viewBox='-100 -100 200 200'>
                      <G strokeLinecap='round' fill='none'>
                        <Path d={heads} stroke={color} strokeWidth={6} opacity={0.09} />
                        <Path d={heads} stroke={tint} strokeWidth={3} opacity={0.34} />
                        <Path d={heads} stroke={LIGHT} strokeWidth={1.12} />
                        <Path d={dust} stroke={tint} strokeWidth={0.88} opacity={0.72} />
                        <Path d={glints} stroke={light} strokeWidth={0.42} opacity={0.76} />
                      </G>
                    </Svg>
                  </Animated.View>
                )
              })}
              <Animated.View
                style={[
                  StyleSheet.absoluteFill,
                  {
                    opacity: tween(
                      [start - 60, start + 75, start + 280, start + 960],
                      [0, 1, 0.48, 0]
                    ),
                    transform: [
                      { scale: tween([start - 60, start + 130, start + 960], [0.06, 0.9, 1.14]) }
                    ]
                  }
                ]}
              >
                <Flare id={`flare${burst}`} color={color} edge={edge} />
              </Animated.View>
            </View>
          </Fragment>
        )
      })}
    </View>
  )
}
