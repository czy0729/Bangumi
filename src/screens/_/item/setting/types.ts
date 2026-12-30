/*
 * @Author: czy0729
 * @Date: 2022-06-17 12:56:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import type { HighlightProps, SegmentedControlProps, TouchableProps } from '@components'
import type { DataSource, IconfontNames, Override, ReactNode, TextStyle, ViewStyle } from '@types'

import type { SETTING_TEXT } from './ds'

export type SettingTextProps = Pick<
  HighlightProps,
  | 'children'
  | 'align'
  | 'selectable'
  | 'allowFontScaling'
  | 'onPress'
  | 'underline'
  | 'numberOfLines'
  | 'noWrap'
> &
  Pick<Props, 'filter'> & {
    role: keyof typeof SETTING_TEXT
    tone?: 'danger' | 'disabled' | 'warning' | 'success' | 'primary' | 'main'
  }

export type SegmentedProps<T extends DataSource> = Pick<
  SegmentedControlProps<T>,
  'values' | 'selectedIndex' | 'enabled' | 'onChange' | 'onValueChange'
>

export type Props = Override<
  TouchableProps,
  {
    contentStyle?: ViewStyle
    show?: boolean

    /** 标题左侧图标 */
    icon?: ReactNode
    hd?: ReactNode | string
    ft?: ReactNode | string

    /** 开关行布局，ft 提供独立命名的开关 */
    switchRow?: boolean

    /** 开关校验状态 */
    switchStatus?: string

    /** 开关校验错误 */
    switchError?: string
    arrow?: boolean
    arrowStyle?: TextStyle
    arrowIcon?: IconfontNames
    arrowSize?: number
    information?: string
    informationStyle?: ViewStyle
    informationType?: 'success' | 'sub'
    filter?: string

    /** 是否二级关联设置 */
    sub?: boolean
    thumb?:
      | false
      | readonly {
          url: string
          _url?: string
          headers?: Record<string, string>
        }[]
    extra?: ReactNode
    onInfoPress?: () => void
  }
>
