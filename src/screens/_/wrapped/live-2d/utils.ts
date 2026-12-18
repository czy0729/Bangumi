/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 03:02:17
 *
 * 发现页 Live2D 代理地址生成
 */
import { HOST, URL_PKG_JQUERY } from '@constants'
import { getWrappedProxyContext, getWrappedProxySign } from '../utils'
import { LIVE_2D_JQUERY_PATH, LIVE_2D_RESOURCE_SIGN_PATH, LIVE_2D_SCRIPT_PATH } from './ds'

/** 获取 Live2D SDK 脚本地址, 直连用户走原站, 其余走内置 CF 节点 */
export function getWrappedLive2DScriptUrl() {
  const proxy = getWrappedProxyContext()
  if (!proxy) return `${HOST}/js/oml-cubism4.min.js?v3`

  return `${proxy.base}${LIVE_2D_SCRIPT_PATH}?v=${getWrappedProxySign(
    LIVE_2D_SCRIPT_PATH,
    proxy.secret
  )}`
}

/** 获取 Live2D jQuery 地址, 直连用户走原站, 其余走内置 CF 节点 */
export function getWrappedLive2DJqueryUrl() {
  const proxy = getWrappedProxyContext()
  if (!proxy) return URL_PKG_JQUERY

  return `${proxy.base}${LIVE_2D_JQUERY_PATH}?v=${getWrappedProxySign(
    LIVE_2D_JQUERY_PATH,
    proxy.secret
  )}`
}

/** 获取 Live2D 资源根地址, 直连用户走 bgm.tv, 其余走内置 CF 节点 (签名在路径内, 供模型相对资源继承) */
export function getWrappedLive2DResourceBaseUrl() {
  const proxy = getWrappedProxyContext()
  if (!proxy) return HOST

  const token = getWrappedProxySign(LIVE_2D_RESOURCE_SIGN_PATH, proxy.secret)
  return `${proxy.base}${LIVE_2D_RESOURCE_SIGN_PATH}/${token}`
}
