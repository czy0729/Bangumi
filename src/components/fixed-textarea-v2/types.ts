/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import type { Override } from '@types'
import type {
  FixedTextareaInstance as BaseInstance,
  Props as BaseProps,
  State
} from '../fixed-textarea/types'
import type { TOOL_ICONS } from './ds'

export type ToolIconProps = {
  name: keyof typeof TOOL_ICONS
  active: boolean
}

export type FixedTextareaInstance = BaseInstance & {
  onListScroll: (offset: number, begin?: boolean) => void
}
export type Props = Override<
  BaseProps,
  {
    /** 当前回复或编辑目标 */
    targetId?: string | number
    /** 回复目标的楼层标识 */
    targetFloor?: string
    /** 编辑区和键盘占用的底部高度 */
    onEditingHeightChange?: (height: number) => void
    /** 成功时返回 true 或后续操作，仅当前稿件可触发跳转。 */
    onSubmit?: (value: string) => Promise<boolean | ((current: boolean) => void | Promise<void>)>
  }
>
export type Selection = State['selection']
export type Mode = 'closed' | 'rest' | 'input' | 'image' | 'link' | 'emoji' | 'history'
export type Library = {
  drafts: string[]
  recent: string[]
  pinned: string
}
export type Edit = { value: string; cursor: number }
export type Preference = Pick<
  State,
  'showSource' | 'showSourceText' | 'emojisGroupSelectedIndex'
> & {
  history: number[]
}
