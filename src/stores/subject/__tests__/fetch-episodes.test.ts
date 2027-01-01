/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 条目章节目录及超长章节的缓存保护
 */
jest.mock('../computed', () => ({ __esModule: true, default: class {} }))
jest.mock('@utils', () => ({
  getTimestamp: () => 123,
  omit: jest.requireActual('@utils/utils').omit
}))
jest.mock('@utils/bucket', () => ({ getBucketId: () => 0 }))
jest.mock('@utils/fetch.v0', () => ({ request: jest.fn() }))
jest.mock('@utils/kv', () => ({}))
jest.mock('@constants', () => ({ API_SUBJECT: () => '/subject/1' }))
jest.mock('../../timeline', () => ({}))
jest.mock('../common', () => ({}))

import { request } from '@utils/fetch.v0'
import Fetch from '../fetch'

const mockRequest = request as jest.Mock
const ep = { id: 100, sort: 1 }
const subject = { id: 1, name: '名称', eps: [ep] }

function createStore() {
  const $: Record<string, any> = new Fetch()
  $.init = jest.fn()
  $.subject = () => ({ ...subject, _loaded: 1 })
  $.epV2 = () => ({ list: [ep], _loaded: 1 })
  $.fetch = jest.fn()
  $.isEqual = () => false
  $.setState = jest.fn()
  $.save = jest.fn()
  return $
}

beforeEach(() => {
  mockRequest.mockReset()
})

describe('fetchSubject', () => {
  it.each([
    {},
    { ...subject, id: 2 },
    { ...subject, error: 'network' },
    { ...subject, code: 404 },
    { ...subject, v0: true, eps: undefined },
    { ...subject, eps: 1 },
    { ...subject, eps: [], eps_count: 12 },
    { ...subject, eps: [ep, null] },
    { ...subject, eps: [ep, ep] },
    { ...subject, eps: [{ ...ep, subject_id: 2 }] }
  ])('异常响应保留已有目录与时间戳: %j', async body => {
    const $ = createStore()
    $.fetch.mockResolvedValue(body)
    expect(await $.fetchSubject(1)).toMatchObject({ _loaded: false })
    expect($.setState).not.toHaveBeenCalled()
    expect($.save).not.toHaveBeenCalled()
  })

  it('条目预览可独立更新标题和封面，不覆盖已有目录', async () => {
    const $ = createStore()
    const images = { medium: 'cover.jpg' }
    $.fetch.mockResolvedValue({ id: 1, type: 3, name_cn: '原声集', images, eps: [null] })
    await $.fetchSubject(1, 'medium')
    expect($.setState.mock.calls[0][0].subject0[1]).toMatchObject({
      name_cn: '原声集',
      images,
      eps: [ep],
      _responseGroup: 'medium',
      _loaded: 123
    })
  })

  it('合法空目录可替换已有目录', async () => {
    const $ = createStore()
    $.fetch.mockResolvedValue({ ...subject, eps: [] })
    await $.fetchSubject('1')
    expect($.setState.mock.calls[0][0].subject0[1]).toMatchObject({ eps: [], _loaded: 123 })
  })
})

describe('fetchSubjectEpV2', () => {
  const data = Array.from({ length: 100 }, (_, index) => ({ id: index + 1, sort: index + 1001 }))

  it.each([{}, { data: [] }, { data: [null], total: 1101 }, { data: [data[0]], total: 1101 }])(
    '超长章节追加页失败或与总数矛盾时不写入前一页: %j',
    async body => {
      const $ = createStore()
      mockRequest.mockResolvedValueOnce({ data, total: 1101 }).mockResolvedValueOnce(body)
      expect(await $.fetchSubjectEpV2(1)).toBe(false)
      expect(mockRequest).toHaveBeenCalledTimes(2)
      expect($.setState).not.toHaveBeenCalled()
    }
  )

  it('追加页完整后一次写入', async () => {
    const $ = createStore()
    mockRequest
      .mockResolvedValueOnce({ data, total: 1101 })
      .mockResolvedValueOnce({ data: [{ id: 101, sort: 1101 }], total: 1101 })
    await $.fetchSubjectEpV2(1)
    expect($.setState).toHaveBeenCalledTimes(1)
    expect($.setState.mock.calls[0][0].epV2[1].list).toHaveLength(101)
    expect(mockRequest).toHaveBeenCalledTimes(2)
  })

  it('按 total 取齐所有分页，超过 1300 集也不截断', async () => {
    const $ = createStore()
    const page = (offset: number, count: number) =>
      Array.from({ length: count }, (_, index) => ({
        id: offset + index + 1,
        sort: offset + index + 1
      }))
    mockRequest
      .mockResolvedValueOnce({ data: page(1000, 100), total: 1301 })
      .mockResolvedValueOnce({ data: page(1100, 100), total: 1301 })
      .mockResolvedValueOnce({ data: page(1200, 100), total: 1301 })
      .mockResolvedValueOnce({ data: page(1300, 1), total: 1301 })
    await $.fetchSubjectEpV2(1)
    expect(mockRequest).toHaveBeenCalledTimes(4)
    expect($.setState.mock.calls[0][0].epV2[1].list).toHaveLength(301)
  })

  it('total 缺失或不足最后一页时拒绝覆盖', async () => {
    const $ = createStore()
    const page1100 = Array.from({ length: 100 }, (_, index) => ({
      id: index + 101,
      sort: index + 1101
    }))
    const page1200 = Array.from({ length: 100 }, (_, index) => ({
      id: index + 201,
      sort: index + 1201
    }))
    mockRequest
      .mockResolvedValueOnce({ data, total: 1301 })
      .mockResolvedValueOnce({ data: page1100, total: 1301 })
      .mockResolvedValueOnce({ data: page1200, total: 1301 })
      .mockResolvedValueOnce({ data: [], total: 1301 })
    expect(await $.fetchSubjectEpV2(1)).toBe(false)
    expect($.setState).not.toHaveBeenCalled()

    const other = createStore()
    mockRequest.mockResolvedValueOnce({ data })
    expect(await other.fetchSubjectEpV2(1)).toBe(false)
    expect(other.setState).not.toHaveBeenCalled()
  })
})
