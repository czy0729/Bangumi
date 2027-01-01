/*
 * @Author: czy0729
 * @Date: 2023-03-11 17:17:39
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { useContext } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { stl } from '@utils'
import { WEB } from '@constants'
import { SkeletonScrollContext } from './hooks'
import Shimmer from './shimmer'
import { getShimmerColors, getSkeletonColor } from './utils'
import { styles } from './styles'

export { getSkeletonColor }

import type { Props as SkeletonProps } from './types'
export type { SkeletonProps }

/** 骨架屏渐变动画 */
export const Skeleton = observer(
  ({ shimmerColors, type = 'app', width, height, duration = 1600 }: SkeletonProps) => {
    const motion = useContext(SkeletonScrollContext)
    if (
      WEB ||
      typeof width !== 'number' ||
      typeof height !== 'number' ||
      Number.isNaN(width) ||
      Number.isNaN(height)
    ) {
      return null
    }

    const colors = shimmerColors || getShimmerColors(type)

    return (
      <View
        style={stl(styles.skeleton, { width, height, backgroundColor: colors[0] })}
        pointerEvents='none'
      >
        {!motion.paused && <Shimmer width={width} colors={colors} duration={duration} />}
      </View>
    )
  }
)

export default Skeleton
