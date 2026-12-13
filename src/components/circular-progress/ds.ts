/*
 * @Author: czy0729
 * @Date: 2026-09-16 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-14 05:20:00
 *
 * 圆环进度的模块级常量
 */

/** 不确定态旋转一圈的时长 (毫秒) */
export const SPIN_DURATION = 1000

/** 不确定态显示的弧长占比 (四分之一圈) */
export const INDETERMINATE_PERCENT = 25

/** 轨道透明度 (进度弧为全色, 轨道淡一些形成层次) */
export const TRACK_OPACITY = 0.28

/** 进度弧单段过渡的时长 (毫秒) */
export const SEGMENT_DURATION = 300

/** 收尾到 100% 那一段的过渡时长 (毫秒) */
export const COMPLETE_DURATION = 500
