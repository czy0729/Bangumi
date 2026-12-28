/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 延迟挂载子树或只延迟图片加载
 */
import { memo } from 'react'
import { View } from 'react-native'
import { useStore } from '@stores'
import { WEB } from '@constants'
import { INVIEW_SHOW } from '@src/config'
import { Flex } from '../flex'
import { InViewContext, useInViewVisible } from '../in-view/context'
import Log from '../in-view/log'
import { computeInViewY, isInViewFastPath } from '../in-view/utils'
import { useInView } from './hooks'

import type { Ctx } from '../in-view/types'
import type { DeferredProps, Props } from './types'

function Deferred({
  viewport,
  y,
  index,
  keepMounted,
  log,
  flex,
  onLayout,
  children,
  ...rest
}: DeferredProps) {
  const { shown, hasY, logY, handleLayout } = useInView({ viewport, y, log, onLayout })
  const parentVisible = useInViewVisible()
  const Container = flex ? Flex : View

  return (
    <Container {...rest} collapsable={hasY ? rest.collapsable : false} onLayout={handleLayout}>
      {keepMounted ? (
        <InViewContext.Provider value={parentVisible && shown}>{children}</InViewContext.Provider>
      ) : shown ? (
        children
      ) : null}
      {log && <Log hasY={hasY} y={y} currentY={logY} index={index} />}
    </Container>
  )
}

function InViewComponent({ index, y, keepMounted, log = INVIEW_SHOW, flex, children, ...rest }: Props) {
  const { $ } = useStore<Ctx>()
  const viewport = $?.state
  if (
    isInViewFastPath({
      web: WEB,
      hasState: !!viewport,
      hasVisibleBottom: !!viewport && 'visibleBottom' in viewport,
      keepMounted,
      index
    })
  ) {
    if (flex) return <Flex {...rest}>{children}</Flex>
    return Object.keys(rest).length ? <View {...rest}>{children}</View> : <>{children}</>
  }

  return (
    <Deferred
      {...rest}
      viewport={viewport}
      index={index}
      y={y}
      keepMounted={keepMounted}
      log={log}
      flex={flex}
    >
      {children}
    </Deferred>
  )
}

export const InView = Object.assign(memo(InViewComponent), { y: computeInViewY })
export { computeInViewY, InViewContext, useInViewVisible }
export type { Props as InViewProps }
export default InView
