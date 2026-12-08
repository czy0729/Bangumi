/*
 * @Author: czy0729
 * @Date: 2024-04-07 09:17:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-11-29 12:34:23
 */
import { NEWS, TEXT_MENU_BROWSER } from '@constants'

export const HM = ['discovery/anitama', 'Anitama'] as const

export const DATA = [...NEWS.map(item => item.label), TEXT_MENU_BROWSER] as const
