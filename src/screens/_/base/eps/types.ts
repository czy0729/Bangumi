/*
 * @Author: czy0729
 * @Date: 2022-06-13 08:07:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-25 20:26:37
 */
import type { Ep } from '@stores/subject/types'
import type { CollectionStatusCn, Loaded, SubjectId, WithViewStyles } from '@types'

/** 章节观看进度: 键为章节 id, 值为章节状态或 `_loaded` 标记 (同 store 的 UserProgress) */
export type UserProgressMap = {
  readonly [epId: string]: CollectionStatusCn | Loaded
}

export type Props = WithViewStyles<{
  /** 详情页模式, 显示 SP 和更多的操作按钮 */
  advance?: boolean

  /** 是否有播放源 */
  canPlay?: boolean

  /** 章节数据 */
  eps?: readonly Ep[]

  /** 外部是否网格模式 */
  grid?: boolean

  /** 外部容器宽度 */
  layoutWidth?: number

  /** 最大显示多少行 */
  lines?: number

  /** 是否已登录 */
  login?: boolean

  /** 当前筛选起点 (与 store 的 filterEps 同值) */
  filterEps?: number

  /** 分页截断时引导页的「从 xx 集开始」选项 */
  filterEpsData?: readonly string[]

  /** 容器右侧的 margin 值 */
  marginRight?: number

  /** 1 行多少个, 为了美观, 通过计算按钮占满 1 行, iPad 会忽略 */
  numbersOfLine?: number

  /** 是否分页, 1 页 4 行按钮, 不分页显示 1 页, 分页会显示 Carousel */
  pagination?: boolean

  /** 非分页列表首次展开时按行挂载普通章节 */
  progressive?: boolean

  /** 条目 Id */
  subjectId?: SubjectId

  /** 用户收藏记录 */
  userProgress?: UserProgressMap

  /** 目前的设备方向 */
  orientation?: string

  /** 按钮是否在改变状态后的使用切换动画 */
  flip?: boolean

  /** 切换动画完成后回调 */
  onFliped?: () => void

  /** 选择回调 */
  onSelect?: (value?: string, item?: Ep, subjectId?: SubjectId) => void

  /** 选择起点章节 (label 为选项原文), 返回筛选后的起点值 */
  onFilterEps?: (label: string) => number | void

  /** @deprecated 长按回调 */
  // onLongPress?: (item?: object, subjectId?: SubjectId) => void
}>

/** memoPassProps 传递给子组件的精简 props */
export type PassProps = Pick<
  Props,
  | 'advance'
  | 'canPlay'
  | 'login'
  | 'filterEpsData'
  | 'numbersOfLine'
  | 'subjectId'
  | 'userProgress'
  | 'flip'
  | 'onFliped'
  | 'onSelect'
> &
  Required<Pick<Props, 'filterEps' | 'onFilterEps'>> & {
    margin: number
    width: number

    /** 章节评论数最小值（用于热力图） */
    commentMin: number

    /** 章节评论数最大值（用于热力图） */
    commentMax: number
  }
