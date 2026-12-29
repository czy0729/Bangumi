/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景类型
 */
import type { SharedValue } from 'react-native-reanimated'
import type { DAY_SCENES, NIGHT_SCENES, WIND_SCENES } from './ds'

/** 首页场景时钟 */
export type Clock = SharedValue<number>

/** 白天场景键 */
export type DayScene = keyof typeof DAY_SCENES

/** 夜间场景键 */
export type NightScene = keyof typeof NIGHT_SCENES

/** 场景键 */
export type Scene = DayScene | NightScene

/** 可响应下拉风力的场景键 */
export type WindScene = (typeof WIND_SCENES)[number]
