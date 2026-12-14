/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 *
 * 搜索结果列表私有类型
 */
export type UseScrollTopOnRefreshOptions = {
  /** 搜索结果加载标识 */
  loaded: boolean | number

  /** 当前分页页码 */
  page: number

  /** 列表标识 (关键字|类型), 变化表示换成另一份结果 */
  identity: string
}

export type GetEstimatedItemHeightOptions = {
  /** 是否列表布局 */
  isList: boolean

  /** 是否人物搜索 */
  isMono: boolean

  /** 是否音乐搜索 */
  isMusic: boolean

  /** 网格布局列数 */
  numColumns: number
}
