/*
 * @Author: czy0729
 * @Date: 2019-04-12 12:15:41
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-20 00:00:00
 */
import { useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'
import { observer } from 'mobx-react'
import { Component, ErrorBoundary, Flex } from '@components'
import { renderWithErrorBoundary } from '@components/error-boundary/utils'
import { _ } from '@stores'
import { useStableFn } from '@utils/hooks'
import { IOS } from '@constants'
import Bg from '../bg'
import Head from '../head'
import Loading from '../loading'
import { BottomEls, TopEls } from './ds'

import type { LayoutChangeEvent } from 'react-native'
import type { Props } from './types'

/** 首屏渲染后每批挂载的区块数 */
const ADMIT_BATCH = 4

/** 首屏渲染后相邻两批的间隔 (ms) */
const ADMIT_INTERVAL = 16

/** 首屏渲染后需要补充挂载的区块总数 */
const DEFERRED_TOTAL = TopEls.filter(item => item.defer).length + BottomEls.length

function HeaderComponent(props: Props) {
  const { onBlockRef, onScrollIntoViewIfNeeded, onReady, onHeightChange } = props
  const [admitted, setAdmitted] = useState(0)
  const handleLayout = useStableFn((event: LayoutChangeEvent) => {
    onHeightChange?.(event.nativeEvent.layout.height)
  })
  const handleReadyLayout = useStableFn((event: LayoutChangeEvent) => {
    onReady?.(event.nativeEvent.layout.y)
  })

  // 首屏只挂载非延迟区块, 导航响应后再分批补齐其余区块
  useEffect(() => {
    let alive = true
    let timer: ReturnType<typeof setTimeout>
    let count = 0
    const step = () => {
      if (!alive) return
      count = Math.min(DEFERRED_TOTAL, count + ADMIT_BATCH)
      setAdmitted(count)
      if (count < DEFERRED_TOTAL) timer = setTimeout(step, ADMIT_INTERVAL)
    }
    timer = setTimeout(step, 0)

    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [])

  // 按原顺序渲染顶部区块
  const elTop = useMemo(() => {
    let deferredIndex = 0
    return TopEls.map(({ el, defer }, index) => {
      if (defer) {
        const current = deferredIndex++
        if (current >= admitted) return null
      }
      return renderWithErrorBoundary(el, index, props)
    })
  }, [admitted, props])

  // 下方区块在顶部延迟区块之后按批挂载
  const elBottom = useMemo(() => {
    const blockProps = { onBlockRef, onScrollIntoViewIfNeeded }
    const admittedTop = TopEls.filter(item => item.defer).length
    return BottomEls.slice(0, Math.max(0, admitted - admittedTop)).map((item, index) =>
      renderWithErrorBoundary(item, index, blockProps)
    )
  }, [admitted, onBlockRef, onScrollIntoViewIfNeeded])

  return (
    <Component key={_.orientation} id='screen-subject-header-component'>
      <View onLayout={handleLayout}>
        {!IOS && (
          <ErrorBoundary>
            <Bg />
          </ErrorBoundary>
        )}
        <Head onBlockRef={onBlockRef} />
        <Flex.Item style={IOS && _.container.plain}>
          {elTop}
          {elBottom}
          <Loading />
        </Flex.Item>
        {admitted >= DEFERRED_TOTAL && <View onLayout={handleReadyLayout} />}
      </View>
    </Component>
  )
}

export default observer(HeaderComponent)
