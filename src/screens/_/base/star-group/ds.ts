/*
 * @Author: czy0729
 * @Date: 2026-12-13 05:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 05:15:00
 *
 * 评分按钮组常量
 */

/** 星级索引 */
export const ITEMS = [1, 2, 3, 4, 5]

/** 含星间空隙的单星触摸宽度 */
export const CELL_WIDTH = 44

/** 星形图标尺寸 */
export const STAR_SIZE = 34

/** 判定滑动的最小位移 */
export const DRAG_THRESHOLD = 6

/** 滑动时整星反馈的最短间隔 */
export const FEEDBACK_INTERVAL = 90

/** 无障碍增减评分 */
export const ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]
