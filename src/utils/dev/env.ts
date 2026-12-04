/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:54:55
 *
 * 运行环境判定 (无依赖, 可被任意模块安全引用)
 */

/** 是否 jest 测试环境, 常驻定时器等副作用需据此跳过 */
export function isTestEnv() {
  return typeof jest !== 'undefined'
}
