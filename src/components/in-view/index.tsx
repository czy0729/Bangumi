/*
 * @Author: czy0729
 * @Date: 2023-04-19 12:14:58
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-08 00:00:00
 */
import { View } from 'react-native'
import { useStore } from '@stores'
import { WEB } from '@constants'
import { INVIEW_SHOW } from '@src/config'
import { Flex } from '../flex'
import { InViewContext } from './context'
import { useInView } from './hooks'
import Log from './log'
import { computeInViewY, getInViewContentMode, isInViewFastPath } from './utils'

export { computeInViewY }
export { InViewContext, useInViewVisible } from './context'

import type { Ctx, InViewComponentType, Props as InViewProps } from './types'
export type { InViewProps }

/** 由于 react-native 没有原生的懒渲染, 根据滚动 y 轴控制懒渲染 */
const InView = (({
  index,
  y,
  keepMounted,
  log = INVIEW_SHOW,
  flex,
  onLayout,
  children,
  ...other
}: InViewProps) => {
  const { $ } = useStore<Ctx>()

  // keepMounted 时不能走 fast path: 跳过 Provider 会让 context 恒为可见, 常驻挂载失去意义
  const isFastPath = isInViewFastPath({
    web: WEB,
    hasState: !!$?.state,
    hasVisibleBottom: !!$?.state && 'visibleBottom' in $.state,
    keepMounted,
    index
  })
  const { shown, currentY, handleLayout, hasY, targetY } = useInView({
    y,
    onLayout,
    log,
    state: $?.state,
    enabled: !isFastPath
  })

  const mode = getInViewContentMode(isFastPath, keepMounted, shown)
  if (mode === 'fast') {
    return Object.keys(other).length ? <View {...other}>{children}</View> : children
  }

  const Component = flex ? Flex : View

  return (
    <Component {...other} collapsable={false} onLayout={hasY ? undefined : handleLayout}>
      {mode === 'context' ? (
        <InViewContext.Provider value={shown}>{children}</InViewContext.Provider>
      ) : mode === 'children' ? (
        children
      ) : null}
      {log && <Log hasY={hasY} y={targetY} currentY={currentY} index={index} />}
    </Component>
  )
}) as unknown as InViewComponentType

InView.y = computeInViewY

export { InView }
export default InView
