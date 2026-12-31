/*
 * @Author: czy0729
 * @Date: 2022-09-27 23:48:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 14:12:08
 *
 * 年鉴年份常量与卡片菜单
 */
import { HOST } from '@constants'
import {
  TEXT_MENU_ENTER,
  TEXT_MENU_ENTER_TBA,
  TEXT_MENU_EXTERNAL_BROWSER,
  TEXT_MENU_EXTERNAL_BROWSER_TBA
} from '@constants/text'

/** 卡片菜单项 */
export const AWARD_MENU_DATA = [TEXT_MENU_ENTER, TEXT_MENU_EXTERNAL_BROWSER] as const

/** TBA 菜单项 */
export const AWARD_MENU_TBA_DATA = [
  TEXT_MENU_ENTER_TBA,
  TEXT_MENU_EXTERNAL_BROWSER_TBA
] as const

/** 各年年鉴入口 (倒序) */
export const YEARS = [2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010] as const

/** 提供图片卡片的年份 */
export const YEARS_BLOCKS = [2021, 2020, 2019, 2018] as const

/** 年鉴地址 */
export const getAwardUri = (year: number, tba = false) =>
  `${HOST}/award/${year}${tba ? '/winner' : ''}` as const
