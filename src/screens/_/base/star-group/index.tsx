/*
 * @Author: czy0729
 * @Date: 2019-03-18 13:33:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 05:58:00
 *
 * 评分按钮组 (5 颗星, 支持半星; 点击后逐级动画到目标分数)
 */
import { observer } from 'mobx-react'
import { Component, Flex, Text, Touchable } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { ITEMS } from './ds'
import { useStarGroup } from './hooks'
import { styles } from './styles'
import { getStarType } from './utils'
import Star from './star'

import type { Props as StarGroupProps } from './types'
export type { StarGroupProps }

/** 评分按钮组 */
export const StarGroup = observer(({ style, value = 0, onChange }: StarGroupProps) => {
  const { current, text, clear, getStarHandler } = useStarGroup({ value, onChange })

  return (
    <Component id='base-star-group'>
      <Flex style={stl(styles.desc, style)}>
        {current !== 0 && (
          <>
            <Text type='warning' size={16}>
              {text}
            </Text>
            <Text style={_.ml.sm} type='sub' size={16}>
              /
            </Text>
            <Touchable style={styles.touchClear} onPress={clear}>
              <Text type='sub' size={16}>
                清除
              </Text>
            </Touchable>
          </>
        )}
      </Flex>
      <Flex style={_.mt.xs}>
        {ITEMS.map(item => (
          <Star
            key={item}
            item={item}
            type={getStarType(current, item)}
            onPress={getStarHandler(item)}
          />
        ))}
      </Flex>
    </Component>
  )
})

export default StarGroup
