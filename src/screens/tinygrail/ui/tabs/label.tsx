/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 *
 * 小圣杯选项卡默认标签
 */
import { memo } from 'react'
import { Flex, Text } from '@components'
import { _ } from '@stores'

import type { LabelProps } from './types'

function TabsLabel({ route, focused, textColor }: LabelProps) {
  return (
    <Flex style={_.container.block} justify='center'>
      <Text style={textColor && { color: textColor }} type='title' size={13} bold={focused}>
        {route.title}
      </Text>
    </Flex>
  )
}

export default memo(TabsLabel)
