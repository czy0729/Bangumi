/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 固定星形遮罩内平移金色渐变
 */
import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import MaskedViewBase from '@react-native-masked-view/masked-view'
import { observer } from 'mobx-react'
import { Iconfont, LinearGradient } from '@components'
import { _ } from '@stores'
import { stl } from '@utils'
import { WEB } from '@constants'
import { STAR_SIZE } from '../ds'
import { getFillOffset } from '../utils'
import { styles } from './styles'

import type { ComponentType } from 'react'
import type { MaskProps, Props } from './types'

// masked-view 0.3.2 的 NativeMethods 构造签名在新版 RN 类型中丢失了 JSX 属性。
const MaskedView = MaskedViewBase as unknown as ComponentType<MaskProps>

function Star({ item, fill, landing, progress, press }: Props) {
  const scaleStyle = useAnimatedStyle(() => {
    const scale =
      landing.value === item ? 1 - press.value * 0.08 + 0.1 * Math.sin(progress.value * Math.PI) : 1
    return { transform: [{ scale }] }
  })
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: getFillOffset(fill.value, item) }]
  }))
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: WEB ? -getFillOffset(fill.value, item) : 0 }]
  }))

  if (WEB) {
    return (
      <Animated.View style={stl(styles.star, scaleStyle)}>
        <Iconfont name='md-star' size={STAR_SIZE} color={_.colorIcon} />
        <Animated.View style={stl(styles.clip, fillStyle)}>
          <Animated.View style={stl(styles.star, iconStyle)}>
            <Iconfont name='md-star' size={STAR_SIZE} color={_.colorWarning} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    )
  }

  return (
    <Animated.View style={scaleStyle}>
      <MaskedView
        style={styles.star}
        maskElement={
          <View style={styles.star}>
            <Iconfont name='md-star' size={STAR_SIZE} color={_.colorPlain} />
          </View>
        }
      >
        <View style={stl(styles.clip, { backgroundColor: _.colorIcon })} />
        <Animated.View style={stl(styles.clip, fillStyle)}>
          <LinearGradient style={styles.star} colors={[_.colorYellow, _.colorWarning]} />
        </Animated.View>
      </MaskedView>
    </Animated.View>
  )
}

export default observer(Star)
