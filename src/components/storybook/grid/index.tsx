/*
 * @Author: czy0729
 * @Date: 2023-04-05 01:32:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-18 04:17:23
 */
import { Component } from '../../component'
import { Flex } from '../../flex'
import { StorybookList } from '../list'

import type { Props as StorybookGridProps } from './types'

/** [WEB] 单页面网格列表容器 */
export const StorybookGrid = ({ style, wind, space, children, ...other }: StorybookGridProps) => {
  return (
    <Component id='component-storybook-grid'>
      <StorybookList style={style} wind={wind} space={space}>
        <Flex wrap='wrap' align='start' {...other}>
          {children}
        </Flex>
      </StorybookList>
    </Component>
  )
}

export default StorybookGrid
