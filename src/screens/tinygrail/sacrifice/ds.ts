/*
 * @Author: czy0729
 * @Date: 2022-11-11 05:08:08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 23:30:00
 *
 * 资产重组分区与排序选项
 */
import { _ } from '@stores'

export const COMPONENT = 'TinygrailSacrifice'

export const SECTIONS = [
  '总览',
  '献祭',
  '通天塔',
  '精炼',
  '道具',
  '竞拍',
  '固定资产',
  '董事会'
] as const

export const AUCTIONS_SORT_DS = ['默认', '出价', '数量', '成交'] as const

export const TEMPLES_SORT_DS = ['默认', '精炼', '剩余资产', '星之力', '损耗量', '最近活跃'] as const

export const USERS_SORT_DS = ['默认', '最近活跃'] as const

const DAY_PALETTE = {
  献祭: ['#ffedcf', '#995718'],
  通天塔: ['#e0edff', '#3b629d'],
  精炼: ['#ede3ff', '#7651a0'],
  道具: ['#daf4ed', '#276e64'],
  竞拍: ['#ffe4de', '#a55345']
} as const

const NIGHT_PALETTE = {
  献祭: ['#413342', '#ffce80'],
  通天塔: ['#203c61', '#a9caff'],
  精炼: ['#352e57', '#d3bbff'],
  道具: ['#193e46', '#91dfcb'],
  竞拍: ['#432e43', '#ffb8a8']
} as const

export function toolPalette(title: keyof typeof DAY_PALETTE) {
  return (_.isDark ? NIGHT_PALETTE : DAY_PALETTE)[title]
}