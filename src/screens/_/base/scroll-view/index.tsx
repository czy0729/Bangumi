/*
 * @Author: czy0729
 * @Date: 2025-08-15 14:52:03
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:15:58
 */
import { useCallback, useMemo, useState } from 'react'
import { RefreshControl } from 'react-native'
import { ScrollView as ScrollViewComp } from '@components'
import { _ } from '@stores'
import { feedback } from '@utils'

import type { Props as ScrollViewProps } from './types'
export type { ScrollViewProps }

/** 支持下拉刷新的 ScrollView */
export const ScrollView = ({
  forwardRef,
  style,
  contentContainerStyle,
  colors,
  titleColor,
  tintColor,
  progressBackgroundColor,
  onRefresh,
  onScroll,
  children
}: ScrollViewProps) => {
  const [refreshing, setRefreshing] = useState(false)
  const { colorMain, colorSub, colorPlain } = _
  const colorDarkModeLevel2 = _._colorDarkModeLevel2

  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return

    setRefreshing(true)
    try {
      await onRefresh()
      setRefreshing(false)
      feedback(true)
    } catch (ex) {
      setRefreshing(false)
    }
  }, [onRefresh])

  /** 下拉刷新控件, 参数不变时复用同一元素 */
  const refreshControl = useMemo(
    () =>
      onRefresh ? (
        <RefreshControl
          colors={colors || [colorMain]}
          titleColor={titleColor || colorSub}
          tintColor={tintColor || colorSub}
          progressBackgroundColor={
            progressBackgroundColor || _.select(colorPlain, colorDarkModeLevel2)
          }
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      ) : null,
    [
      colors,
      handleRefresh,
      onRefresh,
      progressBackgroundColor,
      refreshing,
      tintColor,
      titleColor,
      colorMain,
      colorSub,
      colorPlain,
      colorDarkModeLevel2
    ]
  )

  return (
    <ScrollViewComp
      forwardRef={forwardRef}
      style={style}
      contentContainerStyle={contentContainerStyle}
      refreshControl={refreshControl}
      keyboardDismissMode='on-drag'
      onScroll={onScroll}
    >
      {children}
    </ScrollViewComp>
  )
}

export default ScrollView
