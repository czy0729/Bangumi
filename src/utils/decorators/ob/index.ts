/*
 * @Author: czy0729
 * @Date: 2021-01-16 17:45:32
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-09-08 22:02:04
 */
import { observer } from 'mobx-react'

import type { IReactComponent } from '@types'

/**
 * @deprecated Observer
 * @param Component 组件
 * @param defaultProps 默认 props
 */
export default function ob<T extends IReactComponent>(
  Component: T,
  defaultProps?: Record<string, unknown>
): T {
  if (defaultProps) {
    ;(Component as { defaultProps?: Record<string, unknown> }).defaultProps = defaultProps
  }

  return observer(Component) as T
}
