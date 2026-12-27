/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 按内容策略约束宽度并居中，子级以内容区宽度作为布局上下文
 */
import { memo } from 'react'
import { View } from 'react-native'
import { stl } from '@utils'
import Layout from '../layout'
import useLayoutSize from '../hooks/useLayoutSize'
import { getContainerMetrics } from '../utils'
import { styles } from './styles'

import type { ContainerProps } from '../types'

function Container({
  style,
  variant = 'default',
  padded = true,
  maxWidth,
  gutter,
  contentStyle,
  onLayout,
  children
}: ContainerProps) {
  const { width, handleLayout } = useLayoutSize(onLayout)
  const metrics = getContainerMetrics({ width, variant, padded, maxWidth, gutter })
  const contentLimit = Number.isFinite(metrics.maxWidth) ? { maxWidth: metrics.maxWidth } : undefined

  return (
    <View
      style={stl(styles.outer, { paddingHorizontal: metrics.gutter }, style)}
      onLayout={handleLayout}
    >
      <View style={stl(styles.inner, contentLimit, contentStyle)}>
        <Layout>{children}</Layout>
      </View>
    </View>
  )
}

export default memo(Container)
