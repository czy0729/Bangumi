/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 *
 * 仅订阅滚动位置时挂载状态栏毛玻璃。
 */
import StatusBarBlur from './index.ios'

import type { Props } from './types'

export default function Background(props: Props) {
  return props.scrollY ? <StatusBarBlur {...props} /> : null
}
