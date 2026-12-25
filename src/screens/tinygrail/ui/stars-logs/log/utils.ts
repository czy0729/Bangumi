/*
 * @Author: czy0729
 * @Date: 2026-12-26
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 18:30:00
 *
 * 星之力日志类型文案
 */

export const TYPE_MAP: Record<number, string> = {
  0: '',
  1: '受到攻击',
  2: '鲤鱼之眼',
  3: '精炼成功',
  4: '精炼失败',
  5: '冲星'
}

export function getTypeText(type: number) {
  return TYPE_MAP[type] ?? '受到攻击'
}

export function getRankChange(oldRank: number, rank: number) {
  return (Number(oldRank) || 0) - (Number(rank) || 0)
}
