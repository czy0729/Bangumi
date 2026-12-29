/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 晴日雪原参数
 */
import type { Clock } from '../types'
import type { CRYSTALS } from './utils'

/** 晴日雪原参数 */
export type Props = {
  /** 首页场景时钟 */
  clock: Clock
}

/** 雪面冰晶 */
export type Crystal = (typeof CRYSTALS)[number]
