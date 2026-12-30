/*
 * @Author: czy0729
 * @Date: 2022-06-17 20:11:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import type { JSX, PropsWithChildren } from 'react'
import type { FlexProps } from '@components/flex'
import type {
  ColorValue,
  IconfontNames,
  ReactNode,
  TextStyle,
  ViewStyle,
  WithViewStyles
} from '@types'
import type { Props as RowProps } from '../setting/types'

export type ItemSettingBlockItemProps = PropsWithChildren<
  WithViewStyles<{
    itemStyle?: ViewStyle
    show?: boolean
    active?: boolean

    /** 长列表单行选项，左对齐且高度紧凑 */
    compact?: boolean

    /** 单选卡片的骨架图或自定义预览 */
    preview?: 'list' | 'grid' | 'pagination' | 'continuous' | JSX.Element

    /** 图标: Iconfont 名称或任意节点 (传节点时 iconColor 无效) */
    icon?: IconfontNames | ReactNode
    iconStyle?: TextStyle
    iconColor?: ColorValue
    title?: string
    information?: string
    filter?: string
    onPress?: () => void
  }>
>

export type ItemSettingBlockProps = PropsWithChildren<
  WithViewStyles<
    Pick<RowProps, 'show' | 'icon' | 'information' | 'filter' | 'sub' | 'thumb'> & {
      title?: string
      subStyle?: ViewStyle
      url?: string
      align?: FlexProps['align']

      /** 紧凑间距 */
      compact?: boolean

      /** 子项纵向排列 */
      vertical?: boolean
    }
  >
>

export type SectionProps = PropsWithChildren<
  Required<Pick<ItemSettingBlockProps, 'title'>> & {
    onReset?: () => void
  }
>

export type FiltersProps = SectionProps &
  Pick<ItemSettingBlockProps, 'sub'> & {
    labels: readonly string[]
    counts?: readonly (number | undefined)[]
    selected: number | readonly number[]
    information?: string
    /** 折叠时同时保留的已提交项 */
    pinned?: number
    minChars?: number
    onSelect: (index: number) => void
  }

export type ChipProps = Required<Pick<ItemSettingBlockItemProps, 'title' | 'active'>> &
  Pick<FiltersProps, 'onSelect'> & {
    group: string
    index: number
    width: number
    count?: number
    singleLine?: boolean
    multiple?: boolean
  }

export interface IItemSettingBlock {
  (props: ItemSettingBlockProps): JSX.Element
  Item?: (props: ItemSettingBlockItemProps) => JSX.Element
  Chip?: (props: ChipProps) => JSX.Element
  Filters?: (props: FiltersProps) => JSX.Element
  Section?: (props: SectionProps) => JSX.Element
}
