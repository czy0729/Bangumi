/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 宽容器下并排展示左右两个独立布局上下文，窄容器按 showRight 单栏展示
 */
import { observer } from 'mobx-react'
import { View } from 'react-native'
import { stl } from '@utils'
import Layout from '../layout'
import useLayoutSize from '../hooks/useLayoutSize'
import { getSplitMetrics } from '../utils'
import { SPLIT_BREAKPOINT, SPLIT_LEFT_WIDTH, SPLIT_MIN_RIGHT_WIDTH } from '../ds'
import { memoStyles } from './styles'

import type { SplitViewProps } from '../types'

function SplitView({
  style,
  left,
  right,
  showRight = false,
  breakpoint = SPLIT_BREAKPOINT,
  leftWidth = SPLIT_LEFT_WIDTH,
  minRightWidth = SPLIT_MIN_RIGHT_WIDTH
}: SplitViewProps) {
  const styles = memoStyles()
  const { width, handleLayout } = useLayoutSize()
  const metrics = getSplitMetrics({ width, breakpoint, leftWidth, minRightWidth })

  return (
    <View style={stl(styles.root, style)} onLayout={handleLayout}>
      <View style={styles.row}>
        {(metrics.twoPane || !showRight) && (
          <Layout style={metrics.twoPane ? { width: metrics.leftWidth } : styles.fill}>
            {left}
          </Layout>
        )}
        {metrics.twoPane && <View style={styles.divider} />}
        {(metrics.twoPane || showRight) && <Layout style={styles.fill}>{right}</Layout>}
      </View>
    </View>
  )
}

export default observer(SplitView)
