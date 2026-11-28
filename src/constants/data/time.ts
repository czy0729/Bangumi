/*
 * @Author: czy0729
 * @Date: 2026-09-03 23:11:38
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-28 20:00:00
 *
 * 时间单位
 */

/** 1 分钟 */
export const M1 = 60

/** 2 分钟 */
export const M2 = M1 * 2

/** 5 分钟 */
export const M5 = M1 * 5

/** 15 分钟 */
export const M15 = M1 * 15

/** 1 小时 */
export const H1 = 60 * 60

/** 1 小时 */
export const H = H1

/** 6 小时 */
export const H6 = H * 6

/** 12 小时 */
export const H12 = H * 12

/** 1 天 */

export const D1 = H * 24

/** 1 天 */
export const D = D1

/** 3 天 */
export const D3 = D * 3

/** 7 天 */
export const D7 = D * 7

/** 1 亿 */
export const B = 100000000

/** 1 万 */
export const M = 10000

/**
 * 列表云快照兜底延迟 (毫秒): 真实数据超过该时长仍未返回, 才把快照上屏
 * 真实数据先到的话快照不参与渲染, 避免列表二次跳变
 */
export const SNAPSHOT_FALLBACK_DELAY = 1600
