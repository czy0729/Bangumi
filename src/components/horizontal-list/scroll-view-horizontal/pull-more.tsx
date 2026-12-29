/*
 * @Author: czy0729
 * @Date: 2026-12-29 06:11:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 06:24:25
 *
 * 列表末端左拉提示
 */
import { useCallback } from 'react'
import { View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { stl } from '@utils'
import { Iconfont } from '../../iconfont'
import { ScrollView } from '../../scroll-view'
import { Text } from '../../text'
import { usePullMore } from './hooks'
import { memoStyles, styles } from './styles'

import type { PullMoreProps } from './types'

const LABEL = '查\n看\n更\n多'

function PullMore(props: PullMoreProps) {
  const { onMore: _onMore, ...scrollProps } = props
  const {
    connect,
    handleLayout,
    handleContentSizeChange,
    gesture,
    listStyle,
    hintStyle,
    arrowStyle,
    arrowTintStyle,
    labelTintStyle
  } = usePullMore(props)
  const wrapScroll = useCallback<PullMoreProps['wrapHorizontalScroll']>(
    scroll => <GestureDetector gesture={gesture}>{scroll}</GestureDetector>,
    [gesture]
  )

  return (
    <View style={styles.container}>
      <Animated.View style={listStyle}>
        <ScrollView
          {...scrollProps}
          bounces={false}
          wrapHorizontalScroll={wrapScroll}
          forwardRef={connect}
          onLayout={handleLayout}
          onContentSizeChange={handleContentSizeChange}
        />
      </Animated.View>
      <View
        style={memoStyles().clip}
        pointerEvents='none'
        accessibilityElementsHidden
        importantForAccessibility='no-hide-descendants'
      >
        <Animated.View style={stl(styles.hint, hintStyle)}>
          <Animated.View style={arrowStyle}>
            <Iconfont name='md-arrow-back' size={16} color={_.colorSub} />
            <Animated.View style={stl(styles.tint, arrowTintStyle)}>
              <Iconfont name='md-arrow-back' size={16} color={_.colorMain} />
            </Animated.View>
          </Animated.View>
          <View>
            <Text type='sub' size={11}>
              {LABEL}
            </Text>
            <Animated.View style={stl(styles.tint, labelTintStyle)}>
              <Text type='main' size={11}>
                {LABEL}
              </Text>
            </Animated.View>
          </View>
        </Animated.View>
      </View>
    </View>
  )
}

export default observer(PullMore)
