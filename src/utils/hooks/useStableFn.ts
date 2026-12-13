/*
 * @Author: czy0729
 * @Date: 2026-12-13 22:10:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 22:10:00
 *
 * 稳定回调: 引用恒定, 调用时执行最新一次渲染的实现
 */
import { useCallback, useLayoutEffect, useRef } from 'react'

/**
 * 引用永久稳定的回调, 调用时总是执行最新一次渲染的实现
 *
 * 适用于事件回调 (onPress / onSelect); 若调用会被延迟到数据可能已被复用之后, 应保留正常依赖
 */
export default function useStableFn<Args extends unknown[], Result>(
  fn: (...args: Args) => Result
): (...args: Args) => Result {
  const ref = useRef(fn)
  useLayoutEffect(() => {
    ref.current = fn
  })

  return useCallback((...args: Args) => ref.current(...args), [ref])
}
