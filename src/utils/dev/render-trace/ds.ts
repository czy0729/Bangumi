/*
 * @Author: czy0729
 * @Date: 2026-12-09
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 20:00:00
 *
 * 设置面板常量
 */

/** 与 render trace 共用上报服务 */
export const API = '/api/settings'

/** 长轮询挂起时长 */
export const POLL_WAIT = 20000

/** 断线重试初始间隔 */
export const RETRY_DELAY = 2000

/** 断线重试最大间隔, 服务不可达时退避到这里 */
export const RETRY_MAX_DELAY = 30000
