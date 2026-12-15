/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 *
 * 渐变色标细分与色相插值参数
 */

/** 每段相邻色标的细分子步数 */
export const SUBDIVISIONS = 16

/** 判定走色相短路线的最小色相差 (度) */
export const HUE_DIFF_THRESHOLD = 12

/** 判定有彩色的最小色度 (max - min, 0~1) */
export const CHROMA_THRESHOLD = 0.08

/** 透明端点不参与色相插值的 alpha 阈值 */
export const TRANSPARENT_ALPHA = 0.01

/** 色标缓存条目上限 */
export const CACHE_LIMIT = 100
