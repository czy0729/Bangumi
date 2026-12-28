/*
 * @Author: czy0729
 * @Date: 2024-03-06 12:59:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { _ } from '@stores'
import { _colorTinygrailBorder, _colorTinygrailIcon } from '@styles/colors'

import type { Props } from './types'

const shimmerColorsCache = new Map<string, Props['shimmerColors']>()

/** 获取骨架屏渐变颜色 (响应式, 随主题更新, 内容不变时复用缓存引用) */
export function getShimmerColors(type: Props['type'] = 'app'): Props['shimmerColors'] {
  const dark = _.isDark
  const key = dark ? type : 'light'
  const background = getSkeletonColor(type)
  const highlight = !dark
    ? _.colorIcon
    : type === 'tinygrail'
      ? _colorTinygrailIcon
      : _._colorDarkModeLevel2
  const cached = shimmerColorsCache.get(key)
  if (cached && cached[0] === background && cached[1] === highlight) return cached

  const colors: Props['shimmerColors'] = [background, highlight, background]
  shimmerColorsCache.set(key, colors)
  return colors
}

/** 获取骨架屏背景色 */
export function getSkeletonColor(type?: Props['type']): string {
  if (!_.isDark) return _.colorBg
  return type === 'tinygrail' ? _colorTinygrailBorder : _._colorDarkModeLevel1
}
