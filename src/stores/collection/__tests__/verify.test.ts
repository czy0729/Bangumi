/*
 * @Author: czy0729
 * @Date: 2026-12-06 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 12:00:00
 *
 * 收藏提交回查: v0 type 为数字 title, 与提交状态 value 需换算后比较;
 * 主接口异常路径与网页兜底路径对 before 守卫的使用不同, 两条路径都要覆盖
 */
jest.mock('../computed', () => ({ __esModule: true, default: class {} }))

jest.mock('../init', () => ({
  DEFAULT_COLLECTION_STATUS: '',
  DEFAULT_ORDER: '',
  DEFAULT_SUBJECT_TYPE: '',
  NAMESPACE: 'Collection',
  STATE: {}
}))

jest.mock('../common', () => ({
  cheerioUserCollections: jest.fn(),
  cheerioUserCollectionsTags: jest.fn()
}))

jest.mock('../../subject', () => ({ __esModule: true, default: {} }))

jest.mock('../../user', () => ({
  __esModule: true,
  default: { myId: 'test', formhash: '' }
}))

jest.mock('@utils', () => ({
  confirm: jest.fn(),
  getTimestamp: () => 1700000000,
  sleep: jest.fn(() => Promise.resolve())
}))

jest.mock('@utils/fetch', () => ({
  __esModule: true,
  default: jest.fn(),
  xhr: jest.fn()
}))

jest.mock('@utils/fetch.v0', () => ({
  fetchCollectionSingleV0: jest.fn(),
  request: jest.fn()
}))

jest.mock('@utils/kv', () => ({ heatmap: jest.fn() }))
jest.mock('@utils/subject/anime', () => ({ SORT: {} }))

jest.mock('@constants', () => ({
  API_COLLECTION_ACTION: () => '/api',
  FROZEN_FN: () => {},
  HTML_ACTION_SUBJECT_INTEREST_UPDATE: () => '/html',
  ...jest.requireActual('../../../constants/model/subject')
}))

import { confirm } from '@utils'
import fetch, { xhr } from '@utils/fetch'
import { fetchCollectionSingleV0 } from '@utils/fetch.v0'
import Action from '../action'

const mockFetch = fetch as jest.Mock
const mockXhr = xhr as jest.Mock
const mockSingle = fetchCollectionSingleV0 as jest.Mock
const mockConfirm = confirm as jest.Mock

describe('verifyCollection', () => {
  const $ = new Action() as any

  beforeEach(() => {
    mockSingle.mockReset()
  })

  it('v0 返回数字 title 与提交状态一致时判定成功', async () => {
    mockSingle.mockResolvedValue({ type: '2' })

    await expect($.verifyCollection('1', 'collect', '')).resolves.toBe('success')
  })

  it('v0 返回数字 type 时同样判定成功', async () => {
    mockSingle.mockResolvedValue({ type: 2 })

    await expect($.verifyCollection('1', 'collect', '')).resolves.toBe('success')
  })

  it('提交前后状态一致时不回查, 判定未确认', async () => {
    await expect($.verifyCollection('1', 'collect', 'collect')).resolves.toBe('unknown')
    expect(mockSingle).not.toHaveBeenCalled()
  })

  it('v0 状态与提交状态不一致时判定失败', async () => {
    mockSingle.mockResolvedValue({ type: '3' })

    await expect($.verifyCollection('1', 'collect', '')).resolves.toBe('failed')
  })

  it('v0 查不到时判定未确认', async () => {
    mockSingle.mockResolvedValue(null)

    await expect($.verifyCollection('1', 'collect', '')).resolves.toBe('unknown')
  })

  it('首次读到旧状态, 复查读到新状态时判定成功', async () => {
    mockSingle.mockResolvedValueOnce({ type: '3' }).mockResolvedValueOnce({ type: '2' })

    await expect($.verifyCollection('1', 'collect', '')).resolves.toBe('success')
  })
})

describe('doUpdateCollection', () => {
  const $ = new Action() as any

  beforeEach(() => {
    mockFetch.mockReset()
    mockXhr.mockReset()
    mockSingle.mockReset()
    mockConfirm.mockReset()
    $.collection = jest.fn(() => ({ status: { type: '' } }))
  })

  it('本地已是同状态时, 网页兜底 200 回查一致仍判定成功', async () => {
    $.collection = jest.fn(() => ({ status: { type: 'collect' } }))
    mockFetch.mockResolvedValue({ code: 404 })
    mockXhr.mockImplementation((_args, success) => success())
    mockSingle.mockResolvedValue({ type: '2' })

    await expect($.doUpdateCollection({ subjectId: '1', status: 'collect' })).resolves.toBe(
      'success'
    )
    expect(mockConfirm).not.toHaveBeenCalled()
  })

  it('网页兜底 200 但回查状态不一致时判定失败并解释原因', async () => {
    mockFetch.mockResolvedValue({ code: 404 })
    mockXhr.mockImplementation((_args, success) => success())
    mockSingle.mockResolvedValue({ type: '3' })

    await expect($.doUpdateCollection({ subjectId: '1', status: 'collect' })).resolves.toBe(
      'failed'
    )
    expect(mockConfirm).toHaveBeenCalled()
  })

  it('主接口异常但状态发生变化时, 回查一致判定成功', async () => {
    $.collection = jest.fn(() => ({ status: { type: 'wish' } }))
    mockFetch.mockRejectedValue(new Error('timeout'))
    mockSingle.mockResolvedValue({ type: '2' })

    await expect($.doUpdateCollection({ subjectId: '1', status: 'collect' })).resolves.toBe(
      'success'
    )
  })

  it('主接口异常且提交前后状态一致时不回查, 判定未确认', async () => {
    $.collection = jest.fn(() => ({ status: { type: 'collect' } }))
    mockFetch.mockRejectedValue(new Error('timeout'))

    await expect($.doUpdateCollection({ subjectId: '1', status: 'collect' })).resolves.toBe(
      'unknown'
    )
    expect($.collection).toHaveBeenCalled()
    expect(mockSingle).not.toHaveBeenCalled()
  })
})
