/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 04:15:00
 *
 * wrapped WebView 注入脚本组装
 */
import { getCommonScript } from './common'
import { getImagesScript } from './images'
import { getNavigationScript } from './navigation'
import { getRequestMonitorScript } from './request-monitor'
import { getShareScript } from './share'
import { getThemeScript } from './theme'

type Options = {
  /** 是否启用图片代理接管 */
  enabled: boolean

  /** 是否启用请求监控 (仅开发环境) */
  monitor: boolean

  /** 图片代理节点地址 */
  proxyBase?: string
}

/** 拼装完整的 wrapped 注入脚本 */
export function getInjectedScript({ enabled, monitor, proxyBase = '' }: Options) {
  const fragments = [
    getCommonScript(enabled, proxyBase),
    getNavigationScript(),
    getImagesScript(),
    getShareScript(),
    getThemeScript(),
    monitor ? getRequestMonitorScript() : ''
  ].filter(Boolean)

  return `(function () {
${fragments.join('\n\n')}

  waitBridge();
}());`
}
