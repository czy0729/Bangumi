/*
 * @Author: czy0729
 * @Date: 2024-03-05 03:16:57
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:47:51
 */
import ListWrap from '../list-wrap'

export function renderItem(item: any) {
  return <ListWrap id={item.key} />
}
