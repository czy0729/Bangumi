/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 董事会成员排序
 */
import type { TinygrailBoardMember } from '@types'

/** 按最近活跃排序，不修改原数组 */
export function sortMembers(members: TinygrailBoardMember[], recent: boolean) {
  const list = members.map((member, index) => ({ member, index }))
  if (recent) {
    list.sort((a, b) =>
      (b.member.lastActiveDate || '').localeCompare(a.member.lastActiveDate || '')
    )
  }
  return list
}
