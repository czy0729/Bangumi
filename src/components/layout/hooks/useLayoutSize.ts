/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 通过 onLayout 获取组件自身尺寸，避免读取全局窗口
 */
import { useCallback, useState } from 'react'

import type { LayoutChangeEvent } from 'react-native'

export default function useLayoutSize(onLayout?: (event: LayoutChangeEvent) => void) {
  const [size, setSize] = useState({ width: 0, height: 0 })

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const next = event.nativeEvent.layout
      setSize(prev =>
        prev.width === next.width && prev.height === next.height
          ? prev
          : { width: next.width, height: next.height }
      )
      onLayout?.(event)
    },
    [onLayout]
  )

  return { width: size.width, height: size.height, handleLayout }
}
