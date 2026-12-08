/*
 * @Author: czy0729
 * @Date: 2026-09-06 16:41:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-06 19:23:17
 *
 * 开发调试时用配置
 */

/** 是否开发模式 */
export const DEV = __DEV__ || window?.CONFIG_TYPE === 'DEVELOPMENT'

/** rerender 观察目标 ('.' 按字面匹配), 本地可配 string / string[] */
const rerenderShow = (() => {
  try {
    const local = require('./router.local') as { rerenderShow?: string | string[] }
    if (typeof local.rerenderShow === 'string') return local.rerenderShow
    if (Array.isArray(local.rerenderShow)) {
      const rules = local.rerenderShow.filter(item => typeof item === 'string' && item)
      if (rules.length) return rules
    }
  } catch {}

  return 'ZZZ.'
})()
const rerenderNotShow: string[] = []

/** 观察组件 rerender 用 (开发用) */
export const RERENDER_SHOW = new RegExp(
  (Array.isArray(rerenderShow) ? rerenderShow : [rerenderShow])
    .map(item => item.replace(/\./g, '\\.'))
    .join('|')
)

/** 屏蔽观察组件 rerender 用 (开发用) */
export const RERENDER_NOT_SHOW = rerenderNotShow

/** 打印懒加载组件参数 (开发用) */
export const INVIEW_SHOW = false

/** 显示调试菜单按钮 (安卓、开发用) */
export const ANDROID_DEV_MENU = true

/**
 * 是否不显示图片 (开发调试用, 仅开发模式生效, 默认 false)
 * 本地可在 gitignored 的 src/config/router.local.ts 导出同名常量覆盖 (同 routes.ts 的本地覆盖模式)
 */
export const TEXT_ONLY = (() => {
  if (!DEV) return false

  try {
    const local = require('./router.local') as { TEXT_ONLY?: boolean }
    if (typeof local.TEXT_ONLY === 'boolean') return local.TEXT_ONLY
  } catch {}

  return false
})()

/** render 调试本地覆盖, 结构见 @utils/dev 的 RENDER_TRACE */
export const RENDER_TRACE_LOCAL: Record<string, unknown> = (() => {
  try {
    const local = require('./router.local') as {
      renderTrace?: Record<string, unknown>
      rerenderShow?: string | string[]
    }

    if (local.renderTrace && typeof local.renderTrace === 'object') return local.renderTrace

    // 旧配置只有 rerenderShow 时, 按子串语义转成 include
    const include = (Array.isArray(local.rerenderShow) ? local.rerenderShow : [local.rerenderShow])
      .filter(item => typeof item === 'string' && item)
      .map(item => `**${item}**`)
    if (include.length) return { enabled: true, include }
  } catch {}

  return {}
})()
