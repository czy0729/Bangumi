/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 22:16:26
 *
 * 验证收藏动作到条目类型的推导: 动作可直接决定类型时不查条目, 其余回落到条目 type
 */
jest.mock('@stores', () => ({
  collectionStore: { fetchCollection: jest.fn(), doUpdateSubjectEp: jest.fn() },
  subjectStore: { type: jest.fn(() => '2'), init: jest.fn(), fetchSubjectFromHTML: jest.fn() },
  userStore: { myUserId: 7 }
}))
jest.mock('@constants', () => jest.requireActual('../../../../../constants/model/subject'))

import { collectionStore, subjectStore } from '@stores'
import { autoCompleteEps, getTypeByAction } from '../utils'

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

describe('autoCompleteEps', () => {
  const read = collectionStore.fetchCollection as jest.Mock
  const submit = collectionStore.doUpdateSubjectEp as jest.Mock
  const data = {
    status: { type: 'collect' },
    user: { id: 7 },
    rating: 0,
    comment: '',
    tag: [],
    private: 0
  }

  beforeEach(() => {
    read.mockReset()
    submit.mockReset()
  })

  it.each([
    {},
    { ...data, user: { id: 8 } },
    { ...data, error: 'invalid_token' },
    { status: { type: 'collect' } }
  ])('异常回查 %j 不触发自动完成', async result => {
    read.mockResolvedValue(result)
    const callback = jest.fn()
    await autoCompleteEps('1', 'book', callback)
    expect(callback).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()
  })

  it('本人已读且仅有卷数时不发送未知话数', async () => {
    read.mockResolvedValue(data)
    ;(subjectStore.fetchSubjectFromHTML as jest.Mock).mockResolvedValueOnce({
      book: { totalVol: '2', totalChap: '??' }
    })
    await autoCompleteEps('1', 'book')
    expect(submit).toHaveBeenCalledWith({ subjectId: '1', watchedVols: 2, noConsole: true })
  })
})
