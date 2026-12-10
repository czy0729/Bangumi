/*
 * @Author: czy0729
 * @Date: 2026-12-10 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-10 00:00:00
 *
 * 值深度相等时保持引用稳定
 */
import { renderHook } from '@testing-library/react-native'
import useStableValue from '../useStableValue'

describe('useStableValue', () => {
  it('新对象值一致时复用旧引用', () => {
    const { result, rerender } = renderHook(
      (props: { value: { backgroundColor: string } }) => useStableValue(props.value),
      {
        initialProps: { value: { backgroundColor: 'rgb(32, 32, 32)' } }
      }
    )
    const first = result.current

    rerender({ value: { backgroundColor: 'rgb(32, 32, 32)' } })
    expect(result.current).toBe(first)
  })

  it('值变化时返回新引用', () => {
    const { result, rerender } = renderHook(
      (props: { value: { backgroundColor: string } }) => useStableValue(props.value),
      {
        initialProps: { value: { backgroundColor: 'rgb(32, 32, 32)' } }
      }
    )
    const first = result.current

    rerender({ value: { backgroundColor: 'rgb(16, 16, 16)' } })
    expect(result.current).not.toBe(first)
  })
})
