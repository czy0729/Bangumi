/*
 * @Author: czy0729
 * @Date: 2026-12-20 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 页内分区文字导航
 */
import { ScrollView, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { stl } from '@utils'
import Tab from '../tab'
import { useReveal } from './hooks'
import { memoStyles } from './styles'

import type { SectionNavProps } from './types'

function GrailSectionNav<T extends string>({
  sections,
  current,
  onSelect,
  dividerBefore,
  maxWidth = 600
}: SectionNavProps<T>) {
  const styles = memoStyles()
  const { scroll, onViewportLayout, onItemLayout } = useReveal(current)

  return (
    <View style={styles.topNav}>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={stl(styles.navScroll, { maxWidth })}
        contentContainerStyle={styles.navRow}
        onLayout={onViewportLayout}
      >
        {sections.map(section => {
          const selected = current === section
          return (
            <Flex
              key={section}
              onLayout={event => onItemLayout(section, event, selected)}
            >
              {dividerBefore?.includes(section) && <View style={styles.navDivider} />}
              <Tab label={section} selected={selected} onPress={() => onSelect(section)} />
            </Flex>
          )
        })}
      </ScrollView>
    </View>
  )
}

export default observer(GrailSectionNav) as typeof GrailSectionNav
