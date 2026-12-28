/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { act, renderHook } from '@testing-library/react-native'
import { Keyboard } from 'react-native'
import { useInput } from '../hooks'
import { useKeyboard } from '../hooks/useKeyboard'

import type { FocusEvent, TextInputChangeEvent, TextInputInstance } from '@types'
import type { InputEvents } from '../types'

jest.mock('@stores', () => ({
  _: { window: { height: 800 }, md: 8 }
}))
jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  Keyboard: {
    addListener: jest.fn(),
    metrics: jest.fn()
  }
}))

const runTimers = () => {
  act(() => jest.advanceTimersByTime(0))
}

beforeEach(() => {
  ;(Keyboard.addListener as jest.Mock).mockReset()
  ;(Keyboard.addListener as jest.Mock).mockReturnValue({ remove: jest.fn() })
  ;(Keyboard.metrics as jest.Mock).mockReset()
})

describe('useInput', () => {
  it('受控清空等待外部回写，未回写时保留原生文本和按钮', () => {
    const clear = jest.fn()
    const onChangeText = jest.fn()
    const { result, rerender } = renderHook((props: InputEvents) => useInput(props), {
      initialProps: { customClear: true, value: '原文', onChangeText } as InputEvents
    })
    result.current.inputRef.current = { clear } as unknown as TextInputInstance
    act(() => result.current.handleFocus({} as FocusEvent))
    act(() => result.current.handleClear())
    expect(clear).not.toHaveBeenCalled()
    expect(onChangeText).toHaveBeenCalledWith('')
    expect(result.current.showIcon).toBe(true)
    rerender({ customClear: true, value: '', onChangeText })
    expect(result.current.showIcon).toBe(false)
  })

  it('非受控只跟踪有无文字，清空时同步原生实例和两种回调', () => {
    jest.useFakeTimers()
    const clear = jest.fn()
    const onChange = jest.fn()
    const onChangeText = jest.fn()
    const { result } = renderHook((props: InputEvents) => useInput(props), {
      initialProps: { customClear: true, onChange, onChangeText } as InputEvents
    })
    result.current.inputRef.current = { clear } as unknown as TextInputInstance
    act(() => result.current.handleFocus({} as FocusEvent))
    expect(result.current.showIcon).toBe(false)
    act(() => result.current.handleChange({ nativeEvent: { text: '番' } } as TextInputChangeEvent))
    expect(result.current.showIcon).toBe(true)
    act(() => result.current.handleClear())
    expect(clear).toHaveBeenCalledTimes(1)
    runTimers()
    expect(clear).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ nativeEvent: expect.objectContaining({ text: '' }) })
    )
    expect(onChangeText).toHaveBeenCalledWith('')
    expect(result.current.showIcon).toBe(false)
    jest.useRealTimers()
  })

  it('自动聚焦与提交失焦均补一次延后调用', () => {
    jest.useFakeTimers()
    const focus = jest.fn()
    const blur = jest.fn()
    const onSubmitEditing = jest.fn()
    const { result } = renderHook((props: InputEvents) => useInput(props), {
      initialProps: { autoFocus: true, customClear: false, onSubmitEditing } as InputEvents
    })
    act(() => jest.advanceTimersByTime(120))
    result.current.inputRef.current = { focus, blur } as unknown as TextInputInstance
    act(() => result.current.focus())
    expect(focus).toHaveBeenCalledTimes(1)
    runTimers()
    expect(focus).toHaveBeenCalledTimes(2)
    act(() => result.current.handleSubmit({} as never))
    expect(blur).toHaveBeenCalledTimes(1)
    runTimers()
    expect(blur).toHaveBeenCalledTimes(2)
    jest.useRealTimers()
  })

  it('defaultValue 更新时同步清空按钮显示状态', () => {
    const { result, rerender } = renderHook((props: InputEvents) => useInput(props), {
      initialProps: { customClear: true, defaultValue: '' } as InputEvents
    })
    act(() => result.current.handleFocus({} as FocusEvent))
    expect(result.current.showIcon).toBe(false)
    rerender({ customClear: true, defaultValue: '新内容' })
    expect(result.current.showIcon).toBe(true)
  })

  it('关闭清空时仍跟踪非受控文本，运行期开启后可立即显示清空按钮', () => {
    const onChange = jest.fn()
    const { result, rerender } = renderHook((props: InputEvents) => useInput(props), {
      initialProps: { customClear: false, onChange } as InputEvents
    })
    act(() => result.current.handleFocus({} as FocusEvent))
    act(() => result.current.handleChange({ nativeEvent: { text: '番' } } as TextInputChangeEvent))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(result.current.showIcon).toBe(false)
    rerender({ customClear: true, onChange })
    expect(result.current.showIcon).toBe(true)
  })
})

describe('useKeyboard', () => {
  it('聚焦后回调更新或置空时按最新值触发', () => {
    let show: ((evt: { endCoordinates: { height: number } }) => void) | undefined
    ;(Keyboard.addListener as jest.Mock).mockImplementation((name, handler) => {
      if (name === 'keyboardDidShow') show = handler
      return { remove: jest.fn() }
    })
    const first = jest.fn()
    const second = jest.fn()
    const node = {
      measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) =>
        cb(0, 750, 100, 40),
      isFocused: () => true
    } as unknown as TextInputInstance
    const { result, rerender } = renderHook(
      (props: { onScroll?: (deltaY: number) => void }) => useKeyboard(props.onScroll),
      { initialProps: { onScroll: first } }
    )
    act(() => result.current.measure(node))
    rerender({ onScroll: second })
    act(() => show?.({ endCoordinates: { height: 100 } }))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(98)
    rerender({ onScroll: undefined })
    act(() => show?.({ endCoordinates: { height: 100 } }))
    expect(second).toHaveBeenCalledTimes(1)
    act(() => result.current.cancel())
  })
})
