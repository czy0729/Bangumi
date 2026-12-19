/*
 * @Author: czy0729
 * @Date: 2026-12-19 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-19 20:40:00
 *
 * 2025 年鉴资源代理配置 (年度特化白名单 / 响应类型 / 根相对路径改写)
 */
import { createScopedProxy } from '../../shared/scoped-proxy'
import { isAllowedBgmPath, isAllowedLainPath } from '../../shared/whitelist'
import { LAIN_SECRET_NAME } from '../constants'

/** 2025 年鉴专用资源代理路径前缀 */
export const AWARD_2025_PREFIX = '/award/2025/'

/** 2025 年鉴资源签名路径 */
const AWARD_2025_SIGN_PATH = '/award/2025'

/** 路径签名长度 */
const AWARD_2025_SIGN_LENGTH = 16

/** 2025 年鉴根相对资源路径的文件名校验 (避免改写普通字符串) */
const AWARD_2025_RESOURCE_FILE_LOOKAHEAD =
  '(?=[A-Za-z0-9._~@+-]+(?:\\/[A-Za-z0-9._~@+-]+)*\\.(?:js|mjs|css|png|jpe?g|gif|webp|svg|ico|obj|glb)(?:[?#"\'`\\s)]|$))'

/**
 * 2025 年鉴专用资源代理
 * - 路径形如 /award/2025/<token>/<scope>/<asset>, token 为 AWARD_2025_SIGN_PATH 的 HMAC 签名
 * - scope 为 lain 时仅允许 lain.bgm.tv 图片; scope 为 bgm 时仅允许年鉴所需的 CSS / JS / 图片 / 模型资源
 * - CSS / JS 响应会把根相对资源地址改写为当前代理前缀, 以便 CSS url() 与动态加载继续走代理
 */
export const handleAward2025 = createScopedProxy({
  prefix: AWARD_2025_PREFIX,
  signPath: AWARD_2025_SIGN_PATH,
  signLength: AWARD_2025_SIGN_LENGTH,
  secretName: LAIN_SECRET_NAME,
  cacheNamespace: '__award_2025_cache',
  scopes: {
    lain: { origin: 'https://lain.bgm.tv', isAllowedPath: isAllowedLainPath },
    bgm: { origin: 'https://bgm.tv', isAllowedPath: isAllowedAward2025BgmPath }
  },
  isAllowedType: isAllowedAward2025Type,
  getTransformBody
})

/** 构建 2025 年鉴 CSS / JS 响应改写函数 */
function getTransformBody({ assetPath, assetBase }) {
  if (assetPath.endsWith('.css')) {
    return text => rewriteAward2025Css(text, assetBase)
  }
  if (assetPath.startsWith('/js/') || assetPath === '/min/g=js') {
    return text => rewriteAward2025Js(text, assetBase)
  }
  return undefined
}

/** 是否允许的 2025 年鉴 bgm.tv 资源路径 */
function isAllowedAward2025BgmPath(path) {
  if (
    path === '/css/dist/bangumi.min.css' ||
    path === '/css/award_2025_pre.css' ||
    path === '/css/award_2025_nominate.css' ||
    path === '/css/award_2025_winner.css'
  ) {
    return true
  }
  if (path === '/js/pngfixed.js' || path === '/min/g=js') return true
  if (
    /^\/js\/event\/2025\/(?:three|poly_game|app|console|common|hero_particles|model_obj)\.js$/.test(
      path
    )
  ) {
    return true
  }
  if (path === '/js/three/three.module.min.js' || path === '/js/three/three.core.min.js')
    return true
  if (/^\/js\/three\/jsm\/[A-Za-z0-9._~/-]+\.js$/.test(path)) return true
  if (path === '/js/vendor/html-to-image.min.js') return true
  if (path === '/img/event/2025/bgm_low_poly.obj') return true
  if (path === '/img/event/2025/bgm_38_min.glb') return true
  return isAllowedBgmPath(path) || /^\/img\/[A-Za-z0-9._~/-]+\.ico$/i.test(path)
}

/** 是否允许的 2025 年鉴响应类型 */
function isAllowedAward2025Type(type, assetPath) {
  return (
    type.startsWith('image/') ||
    type.includes('javascript') ||
    type.includes('css') ||
    type.startsWith('application/json') ||
    type.startsWith('application/octet-stream') ||
    (assetPath === '/img/event/2025/bgm_low_poly.obj' && type.startsWith('text/plain'))
  )
}

/** 改写 2025 年鉴 CSS 中的根相对资源地址 */
function rewriteAward2025Css(css, base) {
  return css
    .replace(
      new RegExp(`url\\(\\s*(["']?)\\/(img|css|js)\\/${AWARD_2025_RESOURCE_FILE_LOOKAHEAD}`, 'gi'),
      (match, quote, dir) => `url(${quote}${base}/bgm/${dir}/`
    )
    .replace(
      new RegExp(
        `(@import\\s+)(["'])\\/(img|css|js)\\/${AWARD_2025_RESOURCE_FILE_LOOKAHEAD}`,
        'gi'
      ),
      (match, prefix, quote, dir) => `${prefix}${quote}${base}/bgm/${dir}/`
    )
}

/** 改写 2025 年鉴 JS 中动态加载的根相对资源地址 */
function rewriteAward2025Js(js, base) {
  return js.replace(
    new RegExp(`(["'\`])\\/(js|img|css)\\/${AWARD_2025_RESOURCE_FILE_LOOKAHEAD}`, 'g'),
    (match, quote, dir) => `${quote}${base}/bgm/${dir}/`
  )
}
