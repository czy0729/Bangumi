/*
 * @Author: czy0729
 * @Date: 2026-12-06 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * findSubjectCn / findSubjectJp 的缓存键需区分 subjectId
 */
jest.mock('../utils', () => ({
  getSetting: jest.fn(() => ({ cnFirst: true }))
}))

jest.mock('../../cache', () => ({
  ensureCacheLimit: jest.fn()
}))

jest.mock('../../thirdParty/html', () => ({
  HTMLDecode: jest.fn((value: string) => value)
}))

jest.mock('../../thirdParty/protobuf', () => ({
  get: jest.fn(() => [
    { id: 1, j: '葬送のフリーレン', c: '葬送的芙莉莲' },
    { id: 2, j: '同じ名前', c: '' }
  ])
}))

import { findSubjectCn, findSubjectJp } from '../subject'

describe('findSubjectCn', () => {
  it('按日文名命中', () => {
    expect(findSubjectCn('葬送のフリーレン')).toBe('葬送的芙莉莲')
  })

  it('标题串不在 byJp 但 id 命中时仍能取到中文名', () => {
    expect(findSubjectCn('表记不同A', 1)).toBe('葬送的芙莉莲')
  })

  it('无 id 的兜底结果不影响带 id 的查询', () => {
    expect(findSubjectCn('表记不同B')).toBe('表记不同B')
    expect(findSubjectCn('表记不同B', 1)).toBe('葬送的芙莉莲')
  })
})

describe('findSubjectJp', () => {
  it('按中文名命中', () => {
    expect(findSubjectJp('葬送的芙莉莲')).toBe('葬送のフリーレン')
  })

  it('无 id 的兜底结果不影响带 id 的查询', () => {
    expect(findSubjectJp('译名不同A')).toBe('译名不同A')
    expect(findSubjectJp('译名不同A', 1)).toBe('葬送のフリーレン')
  })
})
