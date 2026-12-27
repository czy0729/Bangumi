/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 */
import { fireEvent, render } from '@testing-library/react-native'
import { View } from 'react-native'
import SplitView from '../split-view'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), View: 'View' }))
jest.mock('@utils', () => ({ stl: (...styles: unknown[]) => styles }))
jest.mock('../split-view/styles', () => ({ memoStyles: () => ({}) }))

describe('SplitView', () => {
  it('首次测量与跨断点时保留持续可见的栏', () => {
    const { root, getByTestId, queryByTestId } = render(
      <SplitView left={<View testID='left' />} right={<View testID='right' />} />
    )
    const resize = (width: number) =>
      fireEvent(root, 'layout', { nativeEvent: { layout: { width, height: 800 } } })
    const left = getByTestId('left')

    resize(768)
    expect(getByTestId('left')).toBe(left)
    expect(getByTestId('right')).toBeTruthy()
    resize(390)
    expect(getByTestId('left')).toBe(left)
    expect(queryByTestId('right')).toBeNull()
  })
})
