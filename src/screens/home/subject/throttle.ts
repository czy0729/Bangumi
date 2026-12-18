/*
 * @Author: czy0729
 * @Date: 2026-12-18 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 00:00:00
 *
 * Subject 条目页节流配置
 */
import { createCooldown, takeQuota } from '@utils/throttle'
import { D1, D7, M15, M5 } from '@constants'

import type { CooldownPolicy } from '@utils/throttle'

/** Subject 条目页冷却策略 */
export const THROTTLE = {
  /** 重进页面的整页刷新判断 */
  init: { ttl: M15, persist: true },

  /** 条目核心数据 */
  subject: { ttl: M5, persist: true },

  /** 网页条目数据 */
  html: { ttl: M5, persist: true },

  /** 播放源 */
  epsData: { ttl: D7, persist: true },

  /** 推荐源 */
  rec: { ttl: D7, persist: true },

  /** 圣地巡游 */
  anitabi: { ttl: D7, persist: true },

  /** VIB 评分 */
  vib: { ttl: D1, persist: true },

  /** 游戏外部截图 */
  screenshots: { ttl: D1, persist: true },

  /** 图集总数 */
  picTotal: { ttl: D7, persist: true }
} as const satisfies Record<string, CooldownPolicy>

/** 条目页一次启动内第三方请求配额 (不区分环境) */
export const QUOTA = {
  anitabi: 8,
  vib: 8,
  thirdParty: 8
} as const

/** 创建条目页节流句柄, 由页面 store 实例持有 */
export function createSubjectThrottle() {
  const cooldowns = {
    init: createCooldown('subject.init', THROTTLE.init),
    subject: createCooldown('subject.subject', THROTTLE.subject),
    html: createCooldown('subject.html', THROTTLE.html),
    epsData: createCooldown('subject.epsData', THROTTLE.epsData),
    rec: createCooldown('subject.rec', THROTTLE.rec),
    anitabi: createCooldown('subject.anitabi', THROTTLE.anitabi),
    vib: createCooldown('subject.vib', THROTTLE.vib),
    screenshots: createCooldown('subject.screenshots', THROTTLE.screenshots),
    picTotal: createCooldown('subject.picTotal', THROTTLE.picTotal)
  } as const

  return {
    cooling: (name: keyof typeof THROTTLE, key?: string | number) =>
      cooldowns[name].cooling(key),
    mark: (name: keyof typeof THROTTLE, key?: string | number, timestamp?: number) =>
      cooldowns[name].mark(key, timestamp),
    takeQuota: (name: keyof typeof QUOTA) => takeQuota(`subject.${name}`, QUOTA[name])
  }
}

/** 条目页节流句柄 */
export type SubjectThrottle = ReturnType<typeof createSubjectThrottle>
