/*
 * @Author: czy0729
 * @Date: 2021-01-21 15:22:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:14
 */
import { useContext } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { observer } from 'mobx-react'
import { Flex, Iconfont, Text } from '@components'
import { _, useStore } from '@stores'
import { ExpandProgress } from '../container'
import { styles } from './styles'

import type { PropsWithChildren } from 'react'
import type { Ctx } from '../../../types'
import type { Props } from './types'

function AnimatedArrow({ children }: PropsWithChildren) {
  const progress = useContext(ExpandProgress)
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.value * 90}deg` }]
  }))
  return <Animated.View style={[styles.icon, iconStyle]}>{children}</Animated.View>
}

function CountVideo({ subjectId, epStatus }: Props) {
  const { $ } = useStore<Ctx>()
  const progress = useContext(ExpandProgress)
  const arrow = <Iconfont name='md-navigate-next' size={22} color={_.colorIcon} />

  return (
    <Flex style={styles.count}>
      <Text type='primary' size={20}>
        {$.countFixed(subjectId, epStatus)}
        <Text type='sub' lineHeight={20}>
          {' '}
          / {$.countRight(subjectId)}
        </Text>
      </Text>
      {progress ? <AnimatedArrow>{arrow}</AnimatedArrow> : <View style={styles.icon}>{arrow}</View>}
    </Flex>
  )
}

export default observer(CountVideo)
