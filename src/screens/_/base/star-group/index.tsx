/*
 * @Author: czy0729
 * @Date: 2019-03-18 13:33:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 五星十分制评分按钮组
 */
import { observer } from 'mobx-react'
import Animated from 'react-native-reanimated'
import { Component, Flex, Text, Touchable } from '@components'
import { getRating, stl } from '@utils'
import { ACTIONS, ITEMS } from './ds'
import { useStarGroup } from './hooks'
import Star from './star'
import { memoStyles } from './styles'

import type { Props as StarGroupProps } from './types'
export type { StarGroupProps }

/** 评分按钮组 */
export const StarGroup = observer(({ style, value = 0, onChange }: StarGroupProps) => {
  const {
    current,
    fill,
    landing,
    press,
    progress,
    scoreStyle,
    clear,
    handleGrant,
    handleMove,
    handleRelease,
    reset,
    handleAction
  } = useStarGroup({ value, onChange })
  const styles = memoStyles()

  return (
    <Component id='base-star-group'>
      <Flex style={stl(styles.desc, style)}>
        {current !== 0 && (
          <>
            <Animated.View style={stl(styles.score, scoreStyle)}>
              <Text style={styles.points} type='warning' size={16} align='right' bold noWrap>
                {current} 分
              </Text>
              <Text style={styles.rating} size={14} align='center' noWrap>
                {getRating(current)}
              </Text>
            </Animated.View>
            <Touchable
              style={styles.touchClear}
              hitSlop={{ top: 8, bottom: 4, left: 0, right: 4 }}
              onPress={clear}
            >
              <Text type='sub' size={13}>
                清除
              </Text>
            </Touchable>
          </>
        )}
      </Flex>
      <Flex
        style={styles.stars}
        pointerEvents='box-only'
        hitSlop={{ top: 4, bottom: 4, left: 0, right: 0 }}
        accessible
        accessibilityRole='adjustable'
        accessibilityLabel='评分'
        accessibilityValue={{ min: 0, max: ITEMS.length * 2, now: current }}
        accessibilityActions={ACTIONS}
        onAccessibilityAction={handleAction}
        onStartShouldSetResponder={() => true}
        onResponderGrant={handleGrant}
        onResponderMove={handleMove}
        onResponderRelease={handleRelease}
        onResponderTerminate={reset}
      >
        {ITEMS.map(item => (
          <Star
            key={item}
            item={item}
            fill={fill}
            landing={landing}
            progress={progress}
            press={press}
          />
        ))}
      </Flex>
    </Component>
  )
})

export default StarGroup
