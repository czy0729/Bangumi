/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { s2t } from '@utils/thirdParty/open-cc'
import { spacing } from '@utils/thirdParty/pangu-lite'

import type { ReactNode } from '@types'

function formatString(value: string, convert: boolean, typeset: boolean) {
  const text = convert ? s2t(value) : value
  return typeset ? spacing(text) : text
}

/** 连续文字和数字一起排版，嵌套组件保留各自的设置与事件。 */
export function formatContent(children: ReactNode, convert: boolean, typeset: boolean): ReactNode {
  if (!convert && !typeset) return children
  if (typeof children === 'string') return formatString(children, convert, typeset)
  if (!Array.isArray(children)) return children

  const nodes = children as ReactNode[]
  let result: ReactNode[] | undefined
  for (let i = 0; i < nodes.length; i++) {
    const item = nodes[i]
    const start = i
    let next: ReactNode
    if (Array.isArray(item)) {
      next = formatContent(item, convert, typeset)
      if (next === item) continue
    } else if (typeof item === 'string' || (typeset && typeof item === 'number')) {
      let text = String(item)
      while (typeset && i + 1 < nodes.length) {
        const sibling = nodes[i + 1]
        if (typeof sibling !== 'string' && typeof sibling !== 'number') break
        text += sibling
        i++
      }
      next = formatString(text, convert, typeset)
      if (next === text) continue
    } else {
      continue
    }

    result ??= nodes.slice()
    result[start] = next
    // 保留后续行内组件的子节点索引。
    if (i > start) result.fill(null, start + 1, i + 1)
  }
  return result ?? nodes
}
