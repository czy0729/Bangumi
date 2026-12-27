/*
 * @Author: czy0729
 * @Date: 2024-01-09 15:44:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:50:00
 *
 * 放送列表渲染函数
 */
import { Text } from '@components'
import { SectionHeader } from '@_'
import { _ } from '@stores'
import Item from '../item'
import { memoStyles } from './styles'

import type { Props as ItemProps } from '../item/types'

/** 分区头部渲染参数 */
type SectionHeaderProps = {
  section: {
    title: string
  }
}

export function renderSectionHeader({ section: { title } }: SectionHeaderProps) {
  const styles = memoStyles()

  return (
    <SectionHeader style={styles.section} size={14}>
      {title}
    </SectionHeader>
  )
}

/** 渲染当前放送日条目（显示时间线） */
export function renderItem({ item }: ItemProps) {
  return <Item item={item} />
}

/** 渲染非当前放送日条目（不显示时间线） */
export function renderOtherDay({ item }: ItemProps) {
  return <Item item={item} hideTimeline />
}

/** 渲染推算页说明 */
export function renderEstimate() {
  return (
    <Text style={_.mb.md} type='sub' size={12} align='center'>
      预计放送 · 按本周节目表推算
    </Text>
  )
}
