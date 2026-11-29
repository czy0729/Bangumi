/*
 * @Author: czy0729
 * @Date: 2026-11-29 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 00:00:00
 */
import { useRef } from 'react'

/**
 * 持有最新值的 ref, 供稳定回调和副作用读取当前渲染的值
 *
 * @param value 需要追踪的值
 */
export default function useLatest<T>(value: T) {
  const ref = useRef(value)
  ref.current = value
  return ref
}
