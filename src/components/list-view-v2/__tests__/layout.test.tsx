/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 */
import { act, render, renderHook } from '@testing-library/react-native'
import { View } from 'react-native'
import { useItemLayout } from '../hooks/useItemLayout'
import type { ReactElement } from 'react'
import type { LayoutOptions } from '../types'
import type { LayoutChangeEvent } from 'react-native'

jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('@constants', () => ({ DEV: false }))
jest.mock('react-native', () => ({
  ...jest.requireActual('react-native'),
  View: 'View'
}))
jest.mock('../../list-view/header-measure', () => {
  const React = require('react')
  return function HeaderMeasure({ children }: { children?: React.ReactNode }) {
    return React.createElement(React.Fragment, null, children)
  }
})
jest.mock('../../list-view/cell-renderer/dev', () => () => null)

const options: LayoutOptions<number> = {
  data: [1, 2, 3],
  numColumns: 2,
  estimatedItemHeight: 100,
  contentContainerStyle: { paddingTop: 24 },
  ListHeaderComponent: <View />,
  generation: 0
}

it('计入顶部留白和 Header 高度，多列按行测量并更新后续偏移', () => {
  const { result } = renderHook(() => useItemLayout(options))
  expect(result.current.getItemLayout).toBeUndefined()

  act(() => {
    ;(
      result.current.ListHeaderComponent as ReactElement<{ onMeasure: (h: number) => void }>
    ).props.onMeasure(56)
  })
  const layout = result.current.getItemLayout!
  expect(layout(undefined, 0)).toEqual({ index: 0, length: 100, offset: 80 })
  expect(layout(undefined, 1)).toEqual({ index: 1, length: 100, offset: 180 })

  const Cell = result.current.CellRendererComponent!
  const view = render(<Cell index={0} />)
  act(() => {
    view
      .UNSAFE_getByType(View)
      .props.onLayout({ nativeEvent: { layout: { width: 320, height: 130 } } } as LayoutChangeEvent)
  })
  expect(layout(undefined, 1)).toEqual({ index: 1, length: 100, offset: 210 })
})
