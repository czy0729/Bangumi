/*
 * @Author: czy0729
 * @Date: 2026-12-19 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 10:00:00
 *
 * Worker CORS 响应头 (资源代理与通用 API 代理两套策略)
 */

/** 公开资源代理的 CORS 响应头 */
export function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    Vary: 'Origin'
  }
}

/**
 * 通用 API 代理的 CORS 响应头
 *
 * 已知取舍 (自用节点, 有意保留, 勿盲目收紧):
 * - Allow-Origin 回显请求方 Origin 且 Allow-Credentials 为 true, Expose-Headers 又暴露了
 *   x-set-cookie (合并后的登录凭证), 理论上任意来源的浏览器脚本都能读到
 * - 实际门槛: 需要知道节点地址; 节点设置 WORKER_SECRET 时还必须通过 x-proxy-key 校验
 * - 如将来需要收紧: 通过密钥校验后再单独追加 Expose-Headers, 或把 Origin 收成白名单
 *   (RN 客户端不受 CORS 约束, 收紧不影响 App)
 */
export function proxyCorsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Expose-Headers': 'Set-Cookie, Location, x-redirect-url, x-set-cookie',
    Vary: 'Origin'
  }
}
