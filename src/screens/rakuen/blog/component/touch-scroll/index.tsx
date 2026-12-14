/*
 * @Author: czy0729
 * @Date: 2019-10-14 22:46:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 21:35:33
 *
 * 楼层进度条: 点击跳转楼层
 */
import { useMemo } from 'react'
import { TouchableWithoutFeedback, View } from 'react-native'
import { observer } from 'mobx-react'
import { Flex, flexStyle, Text } from '@components'
import { useStore } from '@stores'
import { stl } from '@utils'
import { useInsets } from '@utils/hooks'
import { FROZEN_FN, MODEL_RAKUEN_SCROLL_DIRECTION, WEB } from '@constants'
import { memoStyles } from './styles'

import type { Props } from './types'
import type { Ctx } from '../../types'

/** 楼层进度条 */
function TouchScroll({ onPress = FROZEN_FN }: Props) {
  const { $ } = useStore<Ctx>()
  const { headerHeight, bottom } = useInsets()
  const { scrollDirection } = $.setting
  const { list } = $.comments

  const isVertical =
    scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('右侧') ||
    scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('左侧')
  const containerOffsetStyle = useMemo(
    () => (isVertical ? { top: headerHeight } : { bottom: bottom + 50 }),
    [isVertical, headerHeight, bottom]
  )

  if (WEB) return null
  if (scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('隐藏') || !list.length) {
    return null
  }

  const styles = memoStyles()
  const showFloor = [
    Math.floor(list.length * 0.33333),
    Math.floor(list.length * 0.66666),
    list.length - 1
  ]

  const itemStyle = stl(flexStyle(), isVertical ? styles.itemVertical : styles.itemHorizontal)
  const containerStyle = stl(
    scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('右侧')
      ? styles.containerRight
      : scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('左侧')
        ? styles.containerLeft
        : styles.containerBottom,
    containerOffsetStyle
  )

  return (
    <Flex style={containerStyle} direction={isVertical ? 'column' : undefined}>
      <Flex.Item flex={isVertical ? 1 : 3}>
        <TouchableWithoutFeedback onPressIn={() => onPress(-1)}>
          <View style={itemStyle}>
            <Text style={styles.text} type='icon' size={8} align='center'>
              0
            </Text>
          </View>
        </TouchableWithoutFeedback>
      </Flex.Item>
      {list.map((_item, index) => {
        const showFloorText = showFloor.includes(index)
        return (
          <Flex.Item key={index} flex={isVertical ? 1 : showFloorText ? 3 : 1}>
            <TouchableWithoutFeedback onPressIn={() => onPress(index)}>
              <View style={itemStyle}>
                {showFloorText && (
                  <Text style={styles.text} type='icon' size={8} align='center'>
                    {String(list[index].floor || '').replace('#', '')}
                  </Text>
                )}
              </View>
            </TouchableWithoutFeedback>
          </Flex.Item>
        )
      })}
    </Flex>
  )
}

export default observer(TouchScroll)
