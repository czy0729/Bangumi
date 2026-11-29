/*
 * @Author: czy0729
 * @Date: 2026-11-12 22:21:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 07:00:00
 *
 * 筛选组组件常量
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

export const COMPONENT = rc(PARENT, 'Row')

/** 滚动到选中项的外层延迟 (等待布局稳定) */
export const SCROLL_INITIAL_DELAY = 160

/** 单项宽度 */
export const ITEM_WIDTH = 50
export const WIDE_ITEM_WIDTH = 80

/** 使用宽单项的筛选项标题 */
export const WIDE_ITEM_TITLES = ['制作', '开发商', '发行商']
