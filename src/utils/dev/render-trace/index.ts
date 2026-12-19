/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 05:17:07
 *
 * render 调试出口与运行时控制面
 */
import { DEV } from '@src/config'
import { resetStats } from './batch'
import { invalidateTrace, RENDER_TRACE } from './config'
import { reportDump, reportTop } from './report'
import { rt, rtMute, rtProvide, useRenderTrace } from './trace'
import { setRenderTraceEndpoint } from './ds'
import { throttleApi } from '../throttle-trace'

export { RENDER_TRACE, rt, rtMute, rtProvide, setRenderTraceEndpoint, useRenderTrace }
export { reportSettings } from './settings'

/** 控制台调试句柄 (开发环境挂到 globalThis.__RT) */
export const rtApi = {
  /** 追加观察目标; 不传规则时已配置则原样启用, 未配置则观察全部 */
  enable(...rules: string[]) {
    const list = rules.filter(rule => typeof rule === 'string' && rule.trim())
    if (list.length) {
      list.forEach(rule => {
        if (!RENDER_TRACE.include.includes(rule)) RENDER_TRACE.include.push(rule)
      })
    } else if (!RENDER_TRACE.include.length) {
      RENDER_TRACE.include.push('*')
    }

    RENDER_TRACE.enabled = true
    invalidateTrace()
    return RENDER_TRACE
  },

  /** 追加观察目标 */
  watch(rule: string) {
    if (!RENDER_TRACE.include.includes(rule)) RENDER_TRACE.include.push(rule)

    RENDER_TRACE.enabled = true
    invalidateTrace()
    return RENDER_TRACE
  },

  /** 关闭观察 */
  off() {
    RENDER_TRACE.enabled = false
    invalidateTrace()
    return RENDER_TRACE
  },

  /** 追加屏蔽目标 */
  exclude(rule: string) {
    if (!RENDER_TRACE.exclude.includes(rule)) RENDER_TRACE.exclude.push(rule)
    invalidateTrace()
    return RENDER_TRACE
  },

  /** 树形输出开关 */
  tree(value: boolean = true) {
    RENDER_TRACE.tree = value
    return RENDER_TRACE
  },

  /** 父链开关 */
  chain(value: boolean = true) {
    RENDER_TRACE.chain = value
    invalidateTrace()
    return RENDER_TRACE
  },

  /** 只看 props 变化 */
  onlyChanged(value: boolean = true) {
    RENDER_TRACE.onlyChanged = value
    invalidateTrace()
    return RENDER_TRACE
  },

  /** 切换上报地址, 真机用服务启动时打印的局域网地址 */
  endpoint(url: string) {
    setRenderTraceEndpoint(url)
    return url
  },

  /** 清空统计 */
  reset(): void {
    resetStats()
  },

  /** render 次数排行 */
  top(limit?: number): void {
    reportTop(limit)
  },

  /** 渲染过的组件 key 清单 */
  dump(): void {
    reportDump()
  },

  /** 节流调试开关与规则 */
  get throttle() {
    return throttleApi
  },

  config: RENDER_TRACE
}

if (DEV) Object.assign(globalThis, { __RT: rtApi })
