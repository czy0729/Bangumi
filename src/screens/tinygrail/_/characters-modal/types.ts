/*
 * @Author: czy0729
 * @Date: 2024-04-02 11:01:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-07-24 23:15:43
 */
import type { TinygrailItem } from '@types'

/** 小圣杯道具/角色项 */
export type PickItem = Partial<TinygrailItem>

/** 道具选择弹窗 Props */
export type ModalTab = (typeof import('./ds').MODAL_SECTIONS)[number]

export type Props = {
  /** 道具名称 */
  title?: string

  /** 是否显示 */
  visible?: boolean

  /** 左侧选中的角色 */
  leftItem?: PickItem

  /** 右侧指定角色ID */
  rightItemId?: number

  /** 右侧选中的角色 */
  rightItem?: PickItem

  /** 关闭回调 */
  onClose?: () => void

  /** 提交回调 */
  onSubmit?: (params: any) => unknown
}
