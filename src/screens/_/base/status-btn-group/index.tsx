/*
 * @Author: czy0729
 * @Date: 2019-03-20 00:27:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-19 20:29:12
 */
import { useMemo } from 'react'
import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Component, Flex, getTextStyle } from '@components'
import { systemStore } from '@stores'
import { stl } from '@utils'
import { useStableFn } from '@utils/hooks'
import { s2t } from '@utils/thirdParty/open-cc'
import { COLLECTION_STATUS, FROZEN_FN } from '@constants'
import { useStatusBtnGroup } from './hooks'
import { memoStyles } from './styles'

import type { Props as StatusBtnGroupProps } from './types'
export type { StatusBtnGroupProps }

/** 收藏状态取值 */
type StatusValue = (typeof COLLECTION_STATUS)[number]['value']

/** 条目状态选择按钮组 */
export const StatusBtnGroup = observer(
  ({ style, value = '', action = '看', onSelect = FROZEN_FN }: StatusBtnGroupProps) => {
    const { blockStyle, buttonStyles, handleContainerLayout, handleButtonPress } =
      useStatusBtnGroup(value)

    const handlePress = useStableFn((index: number, nextValue: StatusValue) => {
      handleButtonPress(index)

      onSelect(nextValue)
    })
    const pressHandlers = useMemo(
      () => COLLECTION_STATUS.map((item, index) => () => handlePress(index, item.value)),
      [handlePress]
    )

    const styles = memoStyles()

    const { s2t: s2tEnabled } = systemStore.setting
    const labels = useMemo(
      () =>
        COLLECTION_STATUS.map(item => {
          const text = item.label.replace('看', action)
          return s2tEnabled ? s2t(text) : text
        }),
      [action, s2tEnabled]
    )

    return (
      <Component id='base-status-btn-group'>
        <Flex style={stl(styles.group, style)} onLayout={handleContainerLayout}>
          <Animated.View style={[styles.block, blockStyle]} />
          {COLLECTION_STATUS.map((item, index) => {
            return (
              <Flex.Item key={item.label}>
                <Pressable
                  accessibilityRole='button'
                  accessibilityState={{ selected: value === item.value }}
                  onPress={pressHandlers[index]}
                >
                  <Flex style={styles.btn} justify='center'>
                    <Animated.Text
                      style={[getTextStyle({ type: '__plain__' }), buttonStyles[index]]}
                      suppressHighlighting
                      textBreakStrategy='simple'
                      android_hyphenationFrequency='none'
                    >
                      {labels[index]}
                    </Animated.Text>
                  </Flex>
                </Pressable>
              </Flex.Item>
            )
          })}
        </Flex>
      </Component>
    )
  }
)

export default StatusBtnGroup
