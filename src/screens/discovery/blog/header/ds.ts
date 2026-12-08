/*
 * @Author: czy0729
 * @Date: 2024-08-09 03:25:09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-11 12:00:00
 *
 * 头部组件标识与右上角菜单项
 */
import { TEXT_MENU_BROWSER, TEXT_MENU_SPA, WEB } from '@constants'

export const HM = ['discovery/blog', 'DiscoveryBlog'] as const

export const DATA = WEB ? [TEXT_MENU_BROWSER] : [TEXT_MENU_BROWSER, TEXT_MENU_SPA]
