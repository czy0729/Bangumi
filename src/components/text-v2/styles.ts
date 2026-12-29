/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { _ } from '@stores'
import { ensureCacheLimit } from '@utils/cache'
import { WEB } from '@constants'
import { memoStyles } from '../text/styles'
import { computedLineHeight } from '../text/utils'

import type { TextStyle } from '@types'
import type { Props } from '../text/types'

const baseCache = new WeakMap<object, Map<string, TextStyle[]>>()
const styleCache = new WeakMap<TextStyle[], WeakMap<object, TextStyle[]>>()
const overrideCache = new WeakMap<TextStyle[], WeakMap<object, TextStyle[]>>()

function insertStyle(base: TextStyle[], style: TextStyle, index: number) {
  const cache = index === base.length ? overrideCache : styleCache
  let variants = cache.get(base)
  if (typeof style === 'object') {
    const cached = variants?.get(style)
    if (cached) return cached
  }

  const result = base.slice()
  result.splice(index, 0, style)
  if (typeof style === 'object') {
    if (!variants) {
      variants = new WeakMap()
      cache.set(base, variants)
    }
    variants.set(style, result)
  }
  return result
}

export function getTextStyle({
  type = 'desc',
  size = 14,
  lineHeight,
  lineHeightIncrease = 0,
  align = 'left',
  bold = false,
  underline = false,
  shadow = false,
  shrink = false,
  noWrap = false,
  style,
  overrideStyle
}: Partial<Props>) {
  const styles = memoStyles()
  const pt = size + _.device(0, _.padIncrease)
  const adjust = _.fontSizeAdjust
  const letterSpacing = Number(_.letterSpacing)
  const flags = `${bold ? 'b' : ''}${underline ? 'u' : ''}${shadow ? 's' : ''}${shrink ? 'f' : ''}${WEB && noWrap ? 'n' : ''}`
  const key = `${type}:${pt}:${adjust}:${lineHeight}:${lineHeightIncrease}:${_.lineHeightRatio}:${align}:${flags}:${letterSpacing}`
  let cache = baseCache.get(styles)
  let base = cache?.get(key)
  if (!base) {
    const height =
      lineHeight > 0 && lineHeight <= 2
        ? Math.floor((pt + adjust) * lineHeight + lineHeightIncrease)
        : computedLineHeight(size, lineHeight, lineHeightIncrease)
    base = [styles.base]
    if (type) base.push(styles[type])
    if (underline) base.push(styles.underline)
    if (size) base.push((_[`fontSize${pt}`] as TextStyle) ?? (_.fontSize(pt) as TextStyle))
    if (height) {
      base.push(
        WEB
          ? { lineHeight: Math.max(height - 1, 15), minHeight: Math.max(height, 15) }
          : { lineHeight: height }
      )
    }
    if (align === 'center') base.push(styles.alignCenter)
    if (align === 'right') base.push(styles.alignRight)
    if (align === 'justify') base.push(styles.alignJustify)
    if (shadow) base.push(styles.shadow)
    if (shrink) base.push(styles.shrink)
    if (WEB && noWrap) base.push(styles.noWrap)
    if (letterSpacing) base.push({ letterSpacing })
    base.push(styles.text)
    if (bold) base.push(styles.bold)

    if (!cache) {
      cache = new Map()
      baseCache.set(styles, cache)
    }
    cache.set(key, base)
    ensureCacheLimit(cache, 512)
  }

  // 自定义样式位于字体之前，强制覆盖位于字体之后。
  const result = style ? insertStyle(base, style, base.length - (bold ? 2 : 1)) : base
  return overrideStyle ? insertStyle(result, overrideStyle, result.length) : result
}
