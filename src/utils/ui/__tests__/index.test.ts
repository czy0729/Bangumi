/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:38:13
 *
 * showActionSheet: 配置透传与取消回调过滤
 */
jest.mock('@components/action-sheet', () => ({
  ActionSheetStatic: { showActionSheetWithOptions: jest.fn() }
}))

import { ActionSheetStatic } from '@components/action-sheet'
import { showActionSheet } from '../index'

const showActionSheetWithOptions =
  ActionSheetStatic.showActionSheetWithOptions as unknown as jest.Mock

describe('showActionSheet', () => {
  beforeEach(() => {
    showActionSheetWithOptions.mockClear()
  })

  it('透传配置并回调有效索引', () => {
    const callback = jest.fn()
    showActionSheet(['a', 'b'], callback, {
      title: 't',
      message: 'm',
      cancelButtonIndex: 1,
      destructiveButtonIndex: 0
    })

    expect(showActionSheetWithOptions).toHaveBeenCalledWith(
      {
        title: 't',
        message: 'm',
        options: ['a', 'b'],
        cancelButtonIndex: 1,
        destructiveButtonIndex: 0
      },
      expect.any(Function)
    )

    const onSelect = showActionSheetWithOptions.mock.calls[0][1]
    onSelect(0)
    expect(callback).toHaveBeenCalledWith(0)
  })

  it('取消 / 遮罩 / 返回键的 -1 不回调', () => {
    const callback = jest.fn()
    showActionSheet(['a'], callback)

    const onSelect = showActionSheetWithOptions.mock.calls[0][1]
    onSelect(-1)
    expect(callback).not.toHaveBeenCalled()
  })

  it('默认参数为只读空数组', () => {
    showActionSheet()

    expect(showActionSheetWithOptions).toHaveBeenCalledWith(
      expect.objectContaining({ options: [] }),
      expect.any(Function)
    )
  })
})
