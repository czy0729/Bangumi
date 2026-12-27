/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 根据自身容器宽度自动计算列数与单元格宽度
 */
import { memo, useMemo } from 'react'
import { View } from 'react-native'
import { stl } from '@utils'
import Layout from '../layout'
import useLayout from '../hooks/useLayout'
import { getGridMetrics } from '../utils'
import { GRID_GAP, GRID_MIN_ITEM_WIDTH } from '../ds'
import { styles } from './styles'

import type { GridProps } from '../types'

function GridInner<T>({
  data,
  renderItem,
  keyExtractor,
  minItemWidth = GRID_MIN_ITEM_WIDTH,
  gap = GRID_GAP,
  maxColumns
}: Omit<GridProps<T>, 'style'>) {
  const { width } = useLayout()
  const metrics = useMemo(
    () => getGridMetrics({ width, minItemWidth, gap, maxColumns }),
    [width, minItemWidth, gap, maxColumns]
  )

  if (!width) return null

  const lastRow = Math.max(0, Math.ceil(data.length / metrics.columns) - 1)

  return (
    <View style={styles.grid}>
      {data.map((item, index) => {
        const column = index % metrics.columns
        const row = Math.floor(index / metrics.columns)

        return (
          <View
            key={keyExtractor ? keyExtractor(item, index) : index}
            style={{
              width: metrics.itemWidth,
              marginRight: column === metrics.columns - 1 ? 0 : metrics.gap,
              marginBottom: row === lastRow ? 0 : metrics.gap
            }}
          >
            {renderItem({
              item,
              index,
              itemWidth: metrics.itemWidth,
              columns: metrics.columns
            })}
          </View>
        )
      })}
    </View>
  )
}

function Grid<T>({ style, ...other }: GridProps<T>) {
  return (
    <View style={stl(styles.outer, style)}>
      <Layout>
        <GridInner {...other} />
      </Layout>
    </View>
  )
}

export default memo(Grid) as typeof Grid
