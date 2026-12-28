/*
 * @Author: czy0729
 * @Date: 2026-12-06 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 12:00:00
 *
 * 收藏提交、网页进度回查与列表过滤
 */
jest.mock('../computed', () => ({ __esModule: true, default: class {} }))

jest.mock('../init', () => ({
  DEFAULT_COLLECTION_STATUS: '',
  DEFAULT_ORDER: '',
  DEFAULT_SUBJECT_TYPE: '',
  NAMESPACE: 'Collection',
  STATE: {}
}))

jest.mock('../../subject', () => ({ __esModule: true, default: {} }))

jest.mock('../../user', () => ({
  __esModule: true,
  default: { myUserId: 7, formhash: 'token' }
}))

jest.mock('@utils', () => ({
  confirm: jest.fn(),
  info: jest.fn(),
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
  API_COLLECTION: () => '/collection',
  API_COLLECTION_ACTION: () => '/api',
  API_USERS_SUBJECT_COLLECTION: () => '/v0',
  API_SUBJECT_UPDATE_WATCHED: () => '/watched',
  HTML_ACTION_SUBJECT_SET_WATCHED: () => '/ep',
  FROZEN_FN: () => {},
  HTML_ACTION_SUBJECT_INTEREST_UPDATE: () => '/html',
  ...jest.requireActual('../../../constants/model/subject')
}))

import { confirm } from '@utils'
import fetch, { xhr } from '@utils/fetch'
import { fetchCollectionSingleV0, request } from '@utils/fetch.v0'
import Action from '../action'

const mockFetch = fetch as jest.Mock
const mockXhr = xhr as jest.Mock
const mockSingle = fetchCollectionSingleV0 as jest.Mock
const mockConfirm = confirm as jest.Mock

const mockRead = request as jest.Mock
const loggedIn = '<a href="/logout/abc">退出</a>'
const values = {
  subjectId: '1',
  status: 'collect',
  tags: 'A B',
  comment: '新',
  rating: 8,
  privacy: '1'
} as const
const collection = {
  user: { id: 7 },
  status: { type: 'collect' },
  tag: ['A', 'B'],
  comment: '新',
  rating: 8,
  private: 1
}
const v0 = { subject_id: 1, type: 2, tags: ['A', 'B'], comment: '新', rate: 8, private: true }
const $ = new Action() as any

beforeEach(() => {
  mockFetch.mockReset()
  mockXhr.mockReset()
  mockSingle.mockReset()
  mockRead.mockReset()
  mockConfirm.mockReset()
  $.collection = jest.fn(() => ({ ...collection, comment: '旧' }))
})

describe('doUpdateCollection', () => {
  it('完整提交响应核对本人和所有字段，无需回查', async () => {
    mockFetch.mockResolvedValue(collection)
    await expect($.doUpdateCollection(values)).resolves.toBe('success')
    expect(mockRead).not.toHaveBeenCalled()
  })

  it('提交后迟到的旧收藏读取不能写回缓存', async () => {
    const store = new Action() as any
    store.collection = jest.fn(() => ({}))
    store.setState = jest.fn()
    store.save = jest.fn()
    store.fetch = jest.fn().mockResolvedValue({ ...collection, comment: '旧' })
    mockFetch.mockResolvedValue(collection)
    const read = store.fetchCollection(values.subjectId)
    await expect(store.doUpdateCollection(values)).resolves.toBe('success')
    expect((await read).error).toBeTruthy()
    expect(store.setState).not.toHaveBeenCalled()
    expect(store.save).not.toHaveBeenCalled()
  })

  it('服务端重排或去重标签时仍确认成功', async () => {
    mockFetch.mockResolvedValue({ ...collection, tag: ['B', 'A', 'A'] })
    await expect($.doUpdateCollection({ ...values, tags: 'A  B' })).resolves.toBe('success')
  })

  it.each([
    undefined,
    null,
    {},
    [],
    'html',
    { status: { type: 'collect' } },
    { ...collection, user: { id: 8 } }
  ])('异常体 %j 且回查无效时不确认成功', async data => {
    mockFetch.mockResolvedValue(data)
    mockRead.mockResolvedValue({ type: 2 })
    await expect($.doUpdateCollection(values)).resolves.toBe('unknown')
  })

  it.each([{ code: 500 }, { error: 'invalid_token' }])('明确错误 %j 不回查', async data => {
    mockFetch.mockResolvedValue(data)
    await expect($.doUpdateCollection(values)).resolves.toBe('failed')
    expect(mockRead).not.toHaveBeenCalled()
  })

  it('主接口超时且内容未变，无法证明写入生效', async () => {
    $.collection.mockReturnValue(collection)
    mockFetch.mockRejectedValue(new Error('timeout'))
    await expect($.doUpdateCollection(values)).resolves.toBe('unknown')
    expect(mockRead).not.toHaveBeenCalled()
  })

  it('主接口超时，复查完整内容从旧到新才成功', async () => {
    mockFetch.mockRejectedValue(new Error('timeout'))
    mockRead
      .mockResolvedValueOnce({ ...v0, comment: '旧' })
      .mockResolvedValueOnce({ ...v0, type: '2' })
    await expect($.doUpdateCollection(values)).resolves.toBe('success')
    expect(mockRead).toHaveBeenCalledTimes(2)
  })

  it('网页兜底 200 登录页，即便回查内容相同也不成功', async () => {
    mockFetch.mockResolvedValue({ code: 404 })
    mockXhr.mockImplementation((_args, success) => success('<form action="/login">'))
    mockRead.mockResolvedValue(v0)
    await expect($.doUpdateCollection(values)).resolves.toBe('failed')
    expect(mockConfirm).toHaveBeenCalled()
  })

  it.each([{ comment: '' }, { tags: [] }, { rate: 0 }, { private: false }, { type: 3 }])(
    '网页回查字段不同 %j 不算成功',
    async patch => {
      mockFetch.mockResolvedValue({ code: 404 })
      mockXhr.mockImplementation((_args, success) => success(loggedIn))
      mockRead.mockResolvedValue({ ...v0, ...patch })
      await expect($.doUpdateCollection(values)).resolves.toBe('failed')
      expect(mockConfirm).toHaveBeenCalled()
    }
  )

  it('网页回查明确清空、零分和公开也可确认成功', async () => {
    mockFetch.mockResolvedValue({ code: 404 })
    mockXhr.mockImplementation((_args, success) => success(loggedIn))
    mockRead.mockResolvedValue({ ...v0, tags: [], comment: '', rate: 0, private: false })
    await expect(
      $.doUpdateCollection({ ...values, tags: '', comment: '', rating: 0, privacy: '0' })
    ).resolves.toBe('success')
  })
})

describe('doUpdateSubjectEp', () => {
  beforeEach(() => {
    mockXhr.mockImplementation((_args, done) => done(loggedIn))
  })

  it('仅提交已知卷数，显式零值可生效', async () => {
    const success = jest.fn()
    mockSingle.mockResolvedValue({ subject_id: '1', vol_status: 0 })
    await expect($.doUpdateSubjectEp({ subjectId: 1, watchedVols: 0 }, success)).resolves.toBe(true)
    const [{ data }] = mockXhr.mock.calls[0]
    expect(data).not.toHaveProperty('watchedeps')
    expect(data.watched_vols).toBe(0)
    expect(success).toHaveBeenCalledTimes(1)
  })

  it('空值与非数字不发请求，单独章节可提交', async () => {
    await expect(
      $.doUpdateSubjectEp({ subjectId: 1, watchedVols: ' ', watchedEps: NaN })
    ).resolves.toBe(false)
    expect(mockXhr).not.toHaveBeenCalled()
    mockSingle.mockResolvedValue({ subject_id: 1, ep_status: 3 })
    await $.doUpdateSubjectEp({ subjectId: 1, watchedEps: '3', watchedVols: '' })
    expect(mockXhr.mock.calls[0][0].data).not.toHaveProperty('watched_vols')
    await $.doUpdateBookEp({ subjectId: 1, vol: '3' })
    expect(mockFetch.mock.calls[0][0].data).toEqual({ watched_vols: '3' })
  })

  it('登录页、回查不同或失败都不触发成功回调', async () => {
    const success = jest.fn()
    mockXhr.mockImplementationOnce((_args, _done, fail) => fail())
    await expect($.doUpdateSubjectEp({ subjectId: 1, watchedEps: 3 }, success)).resolves.toBe(false)
    mockSingle.mockResolvedValueOnce({ subject_id: 1, ep_status: 2 }).mockResolvedValueOnce(null)
    await expect($.doUpdateSubjectEp({ subjectId: 1, watchedEps: 3 }, success)).resolves.toBe(false)
    await expect($.doUpdateSubjectEp({ subjectId: 1, watchedEps: 3 }, success)).resolves.toBe(false)
    expect(success).not.toHaveBeenCalled()
  })
})

it('仅移除同用户同状态及其标签列表的指定条目', () => {
  const key = '7|anime|collect'
  const list = [{ id: 1 }, { id: 2 }]
  $.state = {
    userCollections: {
      [key]: { list },
      [`${key}|A`]: { list },
      '7|anime|do': { list },
      '17|anime|collect': { list }
    }
  }
  $.userCollectionsKey = () => key
  $.setState = jest.fn()
  $.saveUserCollections = jest.fn()
  $.removeOneInUserCollections({ subjectId: 1 })
  const remaining = { list: [{ id: 2 }] }
  expect($.setState).toHaveBeenCalledWith({
    userCollections: { [key]: remaining, [`${key}|A`]: remaining }
  })
})
