/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ScrollView, View, useWindowDimensions } from 'react-native'
import { observer } from 'mobx-react'
import { Component } from '@components/component'
import { Text } from '@components/text'
import { _, systemStore } from '@stores'
import { stl } from '@utils'
import { useActive, useStableFn } from '@utils/hooks'
import { useSafeAreaInsets } from '@utils/thirdParty/safe-area'
import { MotionContext, useTabAnchor } from '../context'
import { memoStyles } from '../styles'
import { barGeometry, labelLayout } from '../utils'
import { Indicator } from './indicator'
import { Item } from './item'
import { styles as barStyles } from './styles'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from './types'

const EMPTY_CENTERS: number[] = []

export const FloatingBar = observer(({ state, navigation, config }: Props) => {
  const { routes, index } = state
  const styles = memoStyles()
  const active = useActive()
  const motion = useContext(MotionContext)
  const anchor = useTabAnchor()
  const { top, left, right, bottom } = useSafeAreaInsets()
  const { fontScale } = useWindowDimensions()
  const [host, setHost] = useState({ width: 0, height: 0 })
  const onLayout = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout
    setHost(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
  })
  const width = Math.max(0, host.width - left - right)
  const short = host.height - top - bottom < 480
  const gap = width > host.height ? 4 : 8
  const labels = routes.map(route => config[route.name].label)
  const names = labels.join('|')
  const longest = Math.max(...labels.map(label => label.length))
  const metricsKey = `${names}:${fontScale}:${width}:${systemStore.setting.s2t}`
  const [metrics, setMetrics] = useState({ key: '', width: 0, height: 0 })
  const measureText = useStableFn(({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout
    setMetrics(prev =>
      prev.key !== metricsKey
        ? { key: metricsKey, width, height }
        : {
            key: metricsKey,
            width: Math.max(prev.width, width),
            height: Math.max(prev.height, height)
          }
    )
  })
  const layout = useMemo(() => {
    const geometry = barGeometry(width, routes.length)
    const current = metrics.key === metricsKey ? metrics : undefined
    return {
      ...geometry,
      ...labelLayout(geometry.cell, short, fontScale, longest, current?.width, current?.height)
    }
  }, [width, routes.length, metrics, metricsKey, short, fontScale, longest])
  const { bar, cell, padding, scroll, height, single, horizontal, lineHeight, fontSize } = layout
  const key = `${names}:${bar}:${height}:${fontSize}:${horizontal}:${styles.active.color}:${styles.shell.backgroundColor}`
  const geometryKey = `${cell}:${routes.length}:${padding}`
  const [positions, setPositions] = useState({ key: '', centers: [] as number[] })
  const centers = positions.key === geometryKey ? positions.centers : EMPTY_CENTERS
  const measure = useStableFn((i: number, center: number) => {
    setPositions(prev => {
      const next = prev.key === geometryKey ? prev.centers.slice() : []
      if (next[i] === center) return prev
      next[i] = center
      return { key: geometryKey, centers: next }
    })
  })
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const reveal = useStableFn((i: number) => {
    if (!scroll || centers[i] == null) return
    ref.current?.scrollTo({
      x: Math.max(0, Math.min(cell * routes.length - bar, centers[i] - bar / 2)),
      animated: false
    })
  })
  useLayoutEffect(() => reveal(index), [index, centers, bar, scroll, reveal])

  const animate = motion && active && !scroll
  const radius = { borderRadius: scroll ? 0 : 28 }
  const strip = (
    <View style={stl(barStyles.strip, { width: cell * routes.length })}>
      {centers[index] != null && (
        <View style={barStyles.rail} pointerEvents='none'>
          <Indicator key={key} layout={layout} animate={animate} center={centers[index]} />
        </View>
      )}
      {routes.map((route, i) => (
        <Item
          key={route.key}
          route={route}
          navigation={navigation}
          tab={config[route.name]}
          index={i}
          count={routes.length}
          selected={i === index}
          layout={layout}
          active={active}
          animate={animate}
          measure={measure}
          reveal={reveal}
        />
      ))}
    </View>
  )
  const reserve = Math.max(0, bottom + gap + height + 12 - _.bottom)
  return (
    <Component id='component-main-navigation'>
      <View style={stl(barStyles.reserve, { height: width ? reserve : 0 })} pointerEvents='none' />
      <View
        style={stl(barStyles.host, {
          paddingLeft: left,
          paddingRight: right,
          paddingBottom: bottom + gap
        })}
        pointerEvents='box-none'
        onLayout={onLayout}
      >
        {width > 0 && (
          <View
            {...anchor}
            collapsable={false}
            style={stl(styles.shell, radius, { width: bar, height })}
          >
            <View
              style={stl(barStyles.clip, radius, {
                height,
                paddingHorizontal: padding,
                paddingTop: single ? 0 : 4
              })}
            >
              {scroll ? (
                <ScrollView
                  ref={ref}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ height: single ? 48 : height - 8 }}
                  contentContainerStyle={barStyles.strip}
                >
                  {strip}
                </ScrollView>
              ) : (
                strip
              )}
              {scroll &&
                [0, 1].map(i => (
                  <View
                    key={i}
                    pointerEvents='none'
                    style={stl(barStyles.edge, i ? { right: 1 } : { left: 1 }, {
                      backgroundColor: styles.inactive.color
                    })}
                  />
                ))}
              {single && (
                <View
                  style={barStyles.caption}
                  pointerEvents='none'
                  importantForAccessibility='no-hide-descendants'
                >
                  <Text
                    align='center'
                    overrideStyle={{ ...styles.active, fontSize, lineHeight, fontWeight: '500' }}
                  >
                    {labels[index]}
                  </Text>
                </View>
              )}
              <View
                key={metricsKey}
                pointerEvents='none'
                importantForAccessibility='no-hide-descendants'
                style={barStyles.measure}
              >
                {labels.map(label => (
                  <Text
                    key={label}
                    overrideStyle={{ fontSize: 12 * fontScale, lineHeight, fontWeight: '500' }}
                    onLayout={measureText}
                  >
                    {label}
                  </Text>
                ))}
              </View>
            </View>
            <View style={stl(styles.border, radius)} pointerEvents='none' />
          </View>
        )}
      </View>
    </Component>
  )
})
