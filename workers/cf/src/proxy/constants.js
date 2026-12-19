/*
 * @Author: czy0729
 * @Date: 2026-12-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 10:00:00
 *
 * 通用 API 代理 Worker 常量配置
 */

/** 机密键名 */
export const WORKER_SECRET_NAME = 'WORKER_SECRET'

/** 允许的上游域名白名单 */
export const ALLOWED_UPSTREAMS = ['api.bgm.tv', 'bgm.tv', 'next.bgm.tv']

/** 被屏蔽的 IP */
export const BLOCKED_IP = ['0.0.0.0', '127.0.0.1']
