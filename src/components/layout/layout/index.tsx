/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 测量自身尺寸并向子级提供局部布局上下文
 */
import { memo, useMemo } from 'react'
import { View } from 'react-native'
import { LayoutContext } from '../context'
import useLayoutSize from '../hooks/useLayoutSize'
import { getLayoutMetrics } from '../utils'

import type { LayoutProps } from '../types'

function Layout({ style, children, onLayout }: LayoutProps) {
  const { width, height, handleLayout } = useLayoutSize(onLayout)
  const metrics = useMemo(() => getLayoutMetrics(width, height), [width, height])

  return (
    <View style={style} onLayout={handleLayout}>
      <LayoutContext.Provider value={metrics}>{children}</LayoutContext.Provider>
    </View>
  )
}

export default memo(Layout)
