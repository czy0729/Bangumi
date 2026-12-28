/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * Web 滚动容器共用原生端的分页与底部状态
 */
import { createElement, Fragment, isValidElement } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { Flex } from '../flex'
import { styles } from '../list-view/list/styles'
import { StorybookScroll } from '../storybook'

import type { ListPropsWeb } from '../list-view/list/types'
import type { NativeListProps } from './types'

function List<T>({
  data,
  sections,
  renderSectionHeader,
  keyExtractor,
  numColumns,
  ListHeaderComponent: Header,
  ListFooterComponent,
  contentContainerStyle,
  scrollEnabled,
  inverted,
  onScroll,
  onEndReached,
  renderItem
}: NativeListProps<T>) {
  const render = renderItem as ListPropsWeb<T>['renderItem']
  const content = sections
    ? sections.map((section, index) => (
        <View key={`section-${index}`} style={_.container.block}>
          {renderSectionHeader?.({ section })}
          {section.data.map((item, i) => (
            <Fragment key={keyExtractor?.(item, i) ?? i}>
              {render({ item, index: i, section })}
            </Fragment>
          ))}
        </View>
      ))
    : data.map((item, index) => (
        <Fragment key={keyExtractor?.(item, index) ?? index}>{render({ item, index })}</Fragment>
      ))
  return (
    <StorybookScroll
      style={contentContainerStyle}
      scrollEnabled={scrollEnabled}
      inverted={inverted}
      onScroll={onScroll}
      onFooterRefresh={onEndReached ? () => onEndReached({ distanceFromEnd: 0 }) : undefined}
    >
      {Header && (isValidElement(Header) ? Header : createElement(Header as React.ComponentType))}
      {numColumns > 1 ? (
        <Flex style={styles.columnsContainer} wrap='wrap'>
          {content}
        </Flex>
      ) : (
        content
      )}
      {ListFooterComponent}
    </StorybookScroll>
  )
}

export default observer(List)
