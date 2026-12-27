/*
 * @Author: czy0729
 * @Date: 2026-12-20 20:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 精炼面板静态配置
 */
import { COLOR_SECTION } from '@tinygrail/ui'

export const MODES_ORDER = [0, 1, 2] as const

export const SKY = {
  light: ['#060c20a6', '#060c2040', '#060c2014', '#060c2014', '#060c2099'],
  dark: ['#060c20bf', '#060c2099', '#060c2073', '#060c2073', '#060c20bf'],
  locations: [0, 0.25, 0.43, 0.76, 1]
} as const

export const COLORS = [
  COLOR_SECTION.violet[0],
  COLOR_SECTION.jade[0],
  COLOR_SECTION.blue[0],
  COLOR_SECTION.amber[0],
  COLOR_SECTION.coral[0]
] as const
