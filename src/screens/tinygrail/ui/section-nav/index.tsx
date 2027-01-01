/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 12:12:00
 *
 * 页内分区文字导航
 */
import { useState } from 'react'
import { Animated, ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { stl } from '@utils'
import Tab from '../tab'
import GrailDivider from '../divider/vertical'
import OrbitMark from '../tab/orbit-mark'
import { useReveal } from '../hooks'
import { memoStyles } from './styles'

import type { SectionNavProps } from './types'

function ScrollNavComponent<T extends string>({
  sections,
  current,
  labels,
  counts,
  dividerBefore,
  maxWidth = 600,
  labelSize,
  backgroundColor,
  onSelect
}: SectionNavProps<T>) {
  const styles = memoStyles()
  const { scroll, onViewportLayout, onItemLayout } = useReveal(current)

  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={stl(styles.navScroll, { maxWidth, backgroundColor })}
      contentContainerStyle={styles.navRow}
      onLayout={onViewportLayout}
    >
      {sections.map(section => {
        const selected = current === section
        return (
          <Flex key={section} onLayout={event => onItemLayout(section, event, selected)}>
            {dividerBefore?.includes(section) && <GrailDivider style={styles.navDivider} />}
            <Tab
              label={labels?.[section] ?? section}
              count={counts?.[section]}
              labelSize={labelSize}
              selected={selected}
              onPress={() => onSelect(section)}
            />
          </Flex>
        )
      })}
    </ScrollView>
  )
}

const ScrollNav = observer(ScrollNavComponent) as typeof ScrollNavComponent

function EqualNavComponent<T extends string>({
  sections,
  current,
  labels,
  counts,
  maxWidth = 600,
  indicatorPosition,
  tabStyle,
  labelSize,
  onSelect
}: SectionNavProps<T>) {
  const styles = memoStyles()
  const [barWidth, setBarWidth] = useState(0)
  const tabWidth = sections.length ? barWidth / sections.length : 0
  const showAnimated = !!indicatorPosition && !!tabWidth
  const translateX = showAnimated ? Animated.multiply(indicatorPosition, tabWidth) : null

  return (
    <Flex
      style={stl(styles.navEqual, { maxWidth })}
      onLayout={event => {
        const next = event.nativeEvent.layout.width
        if (next !== barWidth) setBarWidth(next)
      }}
    >
      {sections.map(section => (
        <Flex.Item key={section}>
          <Tab
            label={labels?.[section] ?? section}
            count={counts?.[section]}
            style={tabStyle}
            labelSize={labelSize}
            selected={current === section}
            showIndicator={!indicatorPosition}
            onPress={() => onSelect(section)}
          />
        </Flex.Item>
      ))}
      {showAnimated && translateX ? (
        <Animated.View
          style={stl(styles.indicatorSlot, {
            width: tabWidth,
            transform: [{ translateX }]
          })}
          pointerEvents='none'
        >
          <OrbitMark />
        </Animated.View>
      ) : null}
    </Flex>
  )
}

const EqualNav = observer(EqualNavComponent) as typeof EqualNavComponent

function GrailSectionNav<T extends string>({
  mode = 'scroll',
  backgroundColor,
  ...props
}: SectionNavProps<T>) {
  const styles = memoStyles()
  return (
    <View style={stl(styles.topNav, backgroundColor && { backgroundColor })}>
      {mode === 'equal' ? (
        <EqualNav backgroundColor={backgroundColor} {...props} />
      ) : (
        <ScrollNav backgroundColor={backgroundColor} {...props} />
      )}
    </View>
  )
}

export default observer(GrailSectionNav) as typeof GrailSectionNav
