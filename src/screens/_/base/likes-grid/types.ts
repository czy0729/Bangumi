/*
 * @Author: czy0729
 * @Date: 2025-09-04 12:23:27
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import type { BlogId, Id, SubjectId, TopicId } from '@types'

export type Position = 'bottom' | 'top'

export type Style = {
  top?: number
  left?: number
  right?: number
}

/** 贴贴选项 [iconfont 索引, 贴贴值] */
export type LikeGridItem = readonly [number, number]

/** 贴贴选项集合 */
export type LikeGridData = readonly LikeGridItem[]

/** 贴贴浮出选择框 */
export type Props = {
  /** 是否显示 */
  visible: boolean

  /** 层级 key */
  portalKey?: number | string

  /** 点击位置 x */
  x: number

  /** 点击位置 y */
  y: number

  /** 当前已选贴贴值 */
  value: string

  /** 同 mainId, 主类型唯一编号 */
  topicId: TopicId | BlogId | SubjectId

  /** 同 relatedId, 贴贴关联唯一编号 */
  floorId: Id

  /** 授权参数 */
  formhash: string

  /** 贴贴类型 */
  likeType: string | number

  /** 偏移值 */
  offsets?: {
    recommandPosition?: '' | 'top' | 'bottom'
    x?: number
    y?: number
  }
}

/** 贴贴选项网格 */
export type GridProps = Pick<Props, 'value' | 'topicId' | 'floorId' | 'formhash' | 'likeType'> & {
  /** 选项集合 */
  data: LikeGridData
}
