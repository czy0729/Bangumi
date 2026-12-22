/*
 * @Author: czy0729
 * @Date: 2026-12-22 09:23:21
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 09:23:21
 *
 * 人物名册条目类型
 */
import type { EventType, MonoId } from '@types'
import type { TinygrailItem } from '@stores/tinygrail/types'

/** 人物名册条目 */
export type Props = Omit<TinygrailItem, 'id' | 'monoId'> & {
  /** 角色 Id */
  id: MonoId

  /** 角色 monoId, 缺省时回退 id */
  monoId?: MonoId

  /** 当前排序字段 */
  sort: string

  /** 批量编辑时是否选中 */
  selected?: boolean

  /** 点击埋点事件 */
  event?: EventType

  /** 点击时不显示反馈 */
  withoutFeedback?: boolean

  /** 显示操作菜单 */
  showMenu?: boolean
}

/** 头像与收藏标记 */
export type PortraitProps = {
  /** 条目数据 */
  item: Props
}
