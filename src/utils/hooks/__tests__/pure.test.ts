/*
 * @Author: czy0729
 * @Date: 2026-11-30 22:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 09:00:00
 *
 * 纯 hooks: 状态切换、上一次值、最新值、稳定随机项
 */
import { act, renderHook } from '@testing-library/react-native'
import useBoolean from '../useBoolean'
import useLatest from '../useLatest'
import usePrevious from '../usePrevious'
import useStableRandomItem from '../useStableRandomItem'
import useToggle from '../useToggle'

describe('useToggle', () => {
  it('在默认值与反向值之间切换', () => {
    const { result } = renderHook(() => useToggle(false))
    expect(result.current.state).toBe(false)

    act(() => result.current.toggle())
    expect(result.current.state).toBe(true)

    act(() => result.current.toggle())
    expect(result.current.state).toBe(false)
  })

  it('传入值时直接设置, setLeft / setRight 指定两端', () => {
    const { result } = renderHook(() => useToggle(false, true))

    act(() => result.current.toggle(true))
    expect(result.current.state).toBe(true)

    act(() => result.current.setLeft())
    expect(result.current.state).toBe(false)

    act(() => result.current.setRight())
    expect(result.current.state).toBe(true)
  })
})

describe('useBoolean', () => {
  it('按默认值与 setTrue / setFalse 变化', () => {
    const { result } = renderHook(() => useBoolean())
    expect(result.current.state).toBe(false)

    act(() => result.current.setTrue())
    expect(result.current.state).toBe(true)

    act(() => result.current.setFalse())
    expect(result.current.state).toBe(false)

    act(() => result.current.toggle())
    expect(result.current.state).toBe(true)
  })

  it('默认值为 true 时初始即 true', () => {
    const { result } = renderHook(() => useBoolean(true))
    expect(result.current.state).toBe(true)
  })
})

describe('usePrevious', () => {
  it('首次渲染为 undefined, 之后返回上一次的值', () => {
    const { result, rerender } = renderHook(
      (props: { value: number }) => usePrevious(props.value),
      { initialProps: { value: 1 } }
    )
    expect(result.current).toBe(undefined)

    act(() => rerender({ value: 2 }))
    expect(result.current).toBe(1)

    act(() => rerender({ value: 3 }))
    expect(result.current).toBe(2)
  })
})

describe('useLatest', () => {
  it('ref 始终指向当前渲染的值', () => {
    const { result, rerender } = renderHook((props: { value: number }) => useLatest(props.value), {
      initialProps: { value: 1 }
    })
    expect(result.current.current).toBe(1)

    act(() => rerender({ value: 2 }))
    expect(result.current.current).toBe(2)
  })
})

describe('useStableRandomItem', () => {
  it('数组返回数字下标且在集合内', () => {
    const { result } = renderHook(() => useStableRandomItem([10, 20, 30]))
    const [key, value] = result.current

    expect(typeof key).toBe('number')
    expect([10, 20, 30]).toContain(value)
    expect([10, 20, 30][key as number]).toBe(value)
  })

  it('对象返回字符串键且在集合内', () => {
    const source = { a: 1, b: 2 }
    const { result } = renderHook(() => useStableRandomItem(source))
    const [key, value] = result.current

    expect(typeof key).toBe('string')
    expect(source[key as keyof typeof source]).toBe(value)
  })

  it('重新渲染后保持首次取到的项', () => {
    const { result, rerender } = renderHook(
      (props: { list: number[] }) => useStableRandomItem(props.list),
      { initialProps: { list: [10, 20, 30] } }
    )
    const first = result.current

    act(() => rerender({ list: [99] }))
    expect(result.current).toBe(first)
  })

  it('空集合返回空对', () => {
    const { result } = renderHook(() => useStableRandomItem({}))
    expect(result.current).toEqual([null, null])
  })
})
