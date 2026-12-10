/*
 * @Author: czy0729
 * @Date: 2026-12-10 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-10 00:00:00
 */
import { useRef } from 'react'
import { deepEqual } from '../thirdParty/compare'

/** 深度相等时复用上一次引用, 避免样式对象每次渲染都产生新引用 */
export default function useStableValue<T>(value: T): T {
  const ref = useRef(value)
  if (!deepEqual(ref.current, value)) ref.current = value

  return ref.current
}
