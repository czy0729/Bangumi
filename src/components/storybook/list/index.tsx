/*
 * @Author: czy0729
 * @Date: 2023-04-04 21:21:26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-28 16:56:52
 */
import { ScrollView } from 'react-native'
import { stl } from '@utils'
import { SCROLL_VIEW_RESET_PROPS } from '@constants'
import { Component } from '../../component'
import { styles } from './styles'

import type { Props as StorybookListProps } from './types'

/** [WEB] 单页面列表容器 */
export const StorybookList = ({ style, wind, space, children, ...other }: StorybookListProps) => {
  return (
    <Component id='component-storybook-list'>
      <ScrollView
        style={stl(styles.scrollView, style)}
        contentContainerStyle={stl(wind && styles.wind, space && styles.space)}
        {...other}
        {...SCROLL_VIEW_RESET_PROPS}
      >
        {children}
      </ScrollView>
    </Component>
  )
}

export default StorybookList
