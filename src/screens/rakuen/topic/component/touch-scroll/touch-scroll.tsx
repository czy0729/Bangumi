/*
 * @Author: czy0729
 * @Date: 2022-07-04 13:00:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 21:29:01
 */
import { useCallback, useMemo } from 'react'
import { TouchableWithoutFeedback, View } from 'react-native'
import { Flex, flexStyle, Text } from '@components'
import { _ } from '@stores'
import { getTimestamp, stl } from '@utils'
import { memo } from '@utils/decorators'
import { useInsets } from '@utils/hooks'
import { FROZEN_ARRAY, FROZEN_FN, IOS, MODEL_RAKUEN_SCROLL_DIRECTION } from '@constants'
import { COMPONENT_MAIN, DEFAULT_PROPS, HIT_SLOP } from './ds'

import type { TouchableWithoutFeedbackProps } from 'react-native'

export const TouchScroll = memo(
  ({
    styles,
    list = FROZEN_ARRAY,
    readedTime = 0,
    scrollDirection = 'right',
    directFloor = '',
    newFloorStyle = '角标',
    onPress = FROZEN_FN
  }) => {
    const { headerHeight, bottom } = useInsets()

    /** 当前楼层 */
    const currentFloor = useMemo(
      () => (directFloor ? Number(directFloor.match(/\d+/)?.[0] || 0) : 0),
      [directFloor]
    )

    /** 1/3、2/3、末尾节点 */
    const showFloor = useMemo(() => {
      const len = list.length
      return len < 10
        ? [Math.floor(len * 0.66666) - 1, len - 1]
        : [Math.floor(len * 0.33333) - 1, Math.floor(len * 0.66666) - 1, len - 1]
    }, [list.length])

    const isVertical = useMemo(
      () =>
        scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('右侧') ||
        scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('左侧'),
      [scrollDirection]
    )

    const containerStyle = useMemo(() => {
      const container =
        scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('右侧')
          ? styles.containerRight
          : scrollDirection === MODEL_RAKUEN_SCROLL_DIRECTION.getValue('左侧')
          ? styles.containerLeft
          : styles.containerBottom
      return stl(
        container,
        isVertical && {
          top: headerHeight
        },
        !isVertical && {
          bottom: bottom + 50
        }
      )
    }, [styles, scrollDirection, isVertical, headerHeight, bottom])

    const makePressProps = useCallback(
      (index: number): TouchableWithoutFeedbackProps => ({
        hitSlop: HIT_SLOP,
        [IOS ? 'onPress' : 'onPressIn']: () => onPress(index)
      }),
      [onPress]
    )

    const cells = useMemo(
      () =>
        list.map((item, index) => {
          const isCurrent = currentFloor && `#${currentFloor}` === item.floor

          let isNew = false
          if (readedTime) {
            if (getTimestamp(item.time) > readedTime) isNew = true

            if (!isNew) {
              if (item.sub) {
                item.sub.forEach(i => {
                  if (getTimestamp(i.time) > readedTime) isNew = true
                })
              }
            }
          }

          const showFloorText = showFloor.includes(index)
          const itemStyle = stl(
            flexStyle({ justify: 'center' }),
            isVertical ? styles.itemVertical : styles.itemHorizontal,
            isNew && (newFloorStyle === '角标' || newFloorStyle === '红点') && styles.itemNew,
            isNew && newFloorStyle === '背景' && styles.itemNewFull
          )

          return (
            <Flex.Item
              key={index}
              style={showFloorText && styles.itemText}
              flex={isVertical ? 1 : showFloorText ? 3 : 1}
            >
              <TouchableWithoutFeedback {...makePressProps(index)}>
                <View style={itemStyle}>
                  {showFloorText ? (
                    <Text
                      style={_.container.block}
                      type={isNew ? _.select('plain', 'icon') : 'icon'}
                      size={isVertical ? 8 : 9}
                      bold={isCurrent}
                      align='center'
                      noWrap
                    >
                      {String(list[index]?.floor || '').replace('#', '')}
                    </Text>
                  ) : isCurrent ? (
                    <View style={styles.dot} />
                  ) : null}
                </View>
              </TouchableWithoutFeedback>
            </Flex.Item>
          )
        }),
      [list, currentFloor, readedTime, showFloor, isVertical, newFloorStyle, styles, makePressProps]
    )

    return (
      <Flex style={containerStyle} direction={isVertical ? 'column' : undefined}>
        {/* 顶部“1” */}
        <Flex.Item style={styles.itemText} flex={isVertical ? 1 : 3}>
          <TouchableWithoutFeedback {...makePressProps(-1)}>
            <View
              style={stl(flexStyle(), isVertical ? styles.itemVertical : styles.itemHorizontal)}
            >
              <Text style={_.container.block} type='icon' size={8} align='center'>
                1
              </Text>
            </View>
          </TouchableWithoutFeedback>
        </Flex.Item>

        {/* 楼层列表 */}
        {cells}
      </Flex>
    )
  },
  DEFAULT_PROPS,
  COMPONENT_MAIN,
  props => ({
    ...props,
    list: props.list.length
  })
)
