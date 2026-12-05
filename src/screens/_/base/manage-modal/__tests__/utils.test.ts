/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 22:16:26
 *
 * 验证收藏动作到条目类型的推导: 动作可直接决定类型时不查条目, 其余回落到条目 type
 */
jest.mock('@stores', () => ({
  collectionStore: {},
  subjectStore: { type: jest.fn(() => '2') },
  userStore: {}
}))

import { subjectStore } from '@stores'
import { getTypeByAction } from '../utils'

const mockType = subjectStore.type as jest.Mock

beforeEach(() => {
  mockType.mockReset()
  mockType.mockReturnValue('2')
})

describe('getTypeByAction', () => {
  it('听 / 玩 / 读 直接决定类型, 不查条目', () => {
    expect(getTypeByAction('听', '1')).toBe('music')
    expect(getTypeByAction('玩', '1')).toBe('game')
    expect(getTypeByAction('读', '1')).toBe('book')
    expect(mockType).not.toHaveBeenCalled()
  })

  it('其余动作按条目 type 推导', () => {
    mockType.mockReturnValue('2')
    expect(getTypeByAction('看', '1')).toBe('anime')

    mockType.mockReturnValue('1')
    expect(getTypeByAction('看', '1')).toBe('book')

    mockType.mockReturnValue('6')
    expect(getTypeByAction('看', '1')).toBe('real')

    expect(mockType).toHaveBeenCalledWith('1')
  })
})
