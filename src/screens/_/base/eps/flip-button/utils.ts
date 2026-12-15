/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:09:52
 */
import { urlStringify } from '@utils'

import type { Props } from './types'

/** style 可能为数组, 统一按普通对象读取 */
function asStyleMap(style: Props['style']) {
  return (style || {}) as Record<string, unknown>
}

/** 取 style 中的高度, 非数值时返回 undefined */
export function getHeight(style: Props['style']) {
  const { height } = asStyleMap(style)
  return typeof height === 'number' ? height : undefined
}

/** 仅取原始值参与比较, 避免 style 对象无法进入 urlStringify */
export function getSignature(props: Props) {
  return urlStringify({
    text: props.text,
    type: props.type || '',
    styleText: !!props.styleText
  })
}
