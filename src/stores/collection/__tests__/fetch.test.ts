/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 单条收藏、个人列表与批量状态的响应边界
 */
import { fetchHTML } from '@utils/fetch'
import { fetchCollectionSingleV0 } from '@utils/fetch.v0'
import userStore from '../../user'
import { cheerioUserCollections, isNotCollected } from '../common'
import Fetch from '../fetch'

jest.mock('../state', () => ({ __esModule: true, default: class {} }))
jest.mock('../init', () => ({ DEFAULT_COLLECTION_STATUS: 'do', DEFAULT_SUBJECT_TYPE: 'anime' }))
jest.mock('../../user', () => ({
  __esModule: true,
  default: { myUserId: 7, myId: 7, isLogin: true, userInfo: {}, accessToken: { access_token: 'a' } }
}))
jest.mock('@utils/fetch', () => ({ fetchHTML: jest.fn() }))
jest.mock('@utils/fetch.v0', () => ({ fetchCollectionSingleV0: jest.fn() }))
jest.mock('@utils/kv', () => ({}))
jest.mock('@constants', () => ({
  API_COLLECTION: () => 'mock',
  HTML_USER_COLLECTIONS: () => 'mock',
  COLLECTION_STATUS: [{ value: 'do', label: '在看', title: '3' }],
  H12: 43200,
  LIST_EMPTY: { list: [], pagination: { page: 0, pageTotal: 0 } }
}))

const valid = {
  status: { type: 'do' },
  rating: 0,
  comment: '',
  private: 0,
  tag: [],
  user: { id: 7 }
}
const row = '<li class="item"><h3><a class="l" href="/subject/2">标题</a></h3></li>'
const page = `<ul id="browserItemList">${row}</ul><div id="columnSubjectBrowserB"></div>`
const empty =
  '<ul id="browserItemList"></ul><div id="columnSubjectBrowserB"></div><div id="footer"></div>'

function createStore() {
  const $: Record<string, any> = new Fetch()
  $.state = {
    collection: { 2: valid },
    userCollections: { '7|anime|do': { list: [{ id: 1 }], pagination: { page: 1, pageTotal: 2 } } },
    collectionStatus: {},
    _collectionStatusLastFetchMS: {}
  }
  $.init = jest.fn()
  $.save = jest.fn()
  $.log = jest.fn()
  $.error = jest.fn()
  $.fetch = jest.fn()
  $.setState = jest.fn((patch: Record<string, object>) => {
    for (const key of Object.keys(patch)) Object.assign($.state[key], patch[key])
  })
  return $
}

describe('fetchCollection', () => {
  it.each([
    {},
    { error: 'invalid_token' },
    { code: 500 },
    { status: { type: 'do' } },
    { ...valid, tag: [null] },
    { ...valid, user: { id: 8 } }
  ])('无效响应不覆盖缓存 %#', async data => {
    const $ = createStore()
    $.fetch.mockResolvedValue(data)
    expect((await $.fetchCollection(2)).error).toBeTruthy()
    expect($.setState).not.toHaveBeenCalled()
    expect($.save).not.toHaveBeenCalled()
  })

  it('返回真实错误体，只有明确未收藏可触发清理', async () => {
    const $ = createStore()
    const missing = { code: 400, error: 'Nothing found here' }
    $.fetch.mockResolvedValue(missing)
    await expect($.fetchCollection(2)).resolves.toEqual(missing)
    expect(isNotCollected(missing)).toBe(true)
    expect(isNotCollected({ ...missing, code: 404 })).toBe(false)
    expect($.save).not.toHaveBeenCalled()
  })

  it('较晚到达的旧请求不能写回或通知调用方删除', async () => {
    const $ = createStore()
    $.fetch
      .mockResolvedValueOnce({ code: 400, error: 'Nothing found' })
      .mockResolvedValueOnce(valid)
    const stale = $.fetchCollection('2')
    await expect($.fetchCollection(2)).resolves.toEqual(valid)
    expect(isNotCollected(await stale)).toBe(false)
    expect($.save).toHaveBeenCalledTimes(1)
  })

  it('旧账号返回的结果不入库', async () => {
    const $ = createStore()
    $.fetch.mockResolvedValue(valid)
    const first = $.fetchCollection(2)
    Object.assign(userStore, { myUserId: 8 })
    try {
      expect((await first).error).toBeTruthy()
      expect($.save).not.toHaveBeenCalled()
    } finally {
      Object.assign(userStore, { myUserId: 7 })
    }
  })
})

describe('fetchUserCollections', () => {
  it.each([
    '',
    '<div id="columnSubjectBrowserB"></div>',
    '<ul id="browserItemList"></ul>',
    `<ul id="browserItemList">${row}`,
    `<ul id="browserItemList">${row}</ul>`,
    page.replace('/subject/2', '/subject/0'),
    page.replace(row, row + '<li class="item"></li>'),
    page.replace('</ul>', '</ul><div id="multipage"><span class="p_edge">(1 / 2)</span></div>')
  ])('残页不覆盖已有收藏 %#', async html => {
    const $ = createStore()
    ;(fetchHTML as jest.Mock).mockResolvedValueOnce(html)
    const result = await $.fetchUserCollections({}, true)
    expect(result._ok).toBe(false)
    expect(result.list).toEqual([{ id: 1 }])
    expect($.save).not.toHaveBeenCalled()
  })

  it('不同标签分桶，明确空首页更新页数，后续分页拒绝空页', async () => {
    const $ = createStore()
    ;(fetchHTML as jest.Mock).mockResolvedValueOnce(page).mockResolvedValue(empty)
    expect(cheerioUserCollections(page)._ok).toBe(true)
    expect((await $.fetchUserCollections({ tag: '夏' }, true)).list[0].id).toBe('2')
    expect($.userCollections(7, 'anime', 'do', '夏').list[0].id).toBe('2')
    expect((await $.fetchUserCollections({}, false))._ok).toBe(false)
    expect($.userCollections(7, 'anime', 'do').list).toEqual([{ id: 1 }])
    expect(await $.fetchUserCollections({}, true)).toMatchObject({
      _ok: true,
      list: [],
      pagination: { page: 1, pageTotal: 1 }
    })
  })

  it('带分页标记的完整页面可以加载，翻页不能重复上一页', async () => {
    const $ = createStore()
    const rows = Array.from({ length: 24 }, (_, i) => row.replace('/2', `/${i + 1}`)).join('')
    const paginated = (current: number) =>
      page.replace(
        '</ul>',
        `</ul><div id="multipage"><span class="p_cur">${current}</span><span class="p_edge">(${current} / 2)</span></div>`
      )
    ;(fetchHTML as jest.Mock)
      .mockResolvedValueOnce(paginated(1).replace(row, rows))
      .mockResolvedValueOnce(paginated(2))
      .mockResolvedValueOnce(paginated(2).replace('/2', '/25'))
    expect((await $.fetchUserCollections({}, true)).list).toHaveLength(24)
    expect((await $.fetchUserCollections({}, false))._ok).toBe(false)
    expect((await $.fetchUserCollections({}, false)).list).toHaveLength(25)
  })

  it('评分分页暂存不落库', async () => {
    const $ = createStore()
    ;(fetchHTML as jest.Mock).mockResolvedValueOnce(page)
    expect((await $.fetchUserCollections({ staged: true }, true))._ok).toBe(true)
    expect($.setState).not.toHaveBeenCalled()
    expect($.save).not.toHaveBeenCalled()
  })
})

it('批量查询只记录状态有效且条目匹配的成功时间', async () => {
  const $ = createStore()
  Object.assign(jest.requireMock('@utils'), {
    queue: (tasks: (() => Promise<void>)[]) => Promise.all(tasks.map(task => task()))
  })
  ;(fetchCollectionSingleV0 as jest.Mock)
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ subject_id: 2, type: 3 })
    .mockResolvedValueOnce({ subject_id: 3, type: 99 })
    .mockResolvedValueOnce({ subject_id: 5, type: 3 })
  await expect($.fetchCollectionStatusQueue([1, 2, 3, 4])).resolves.toEqual({ 2: '在看' })
  expect($.state._collectionStatusLastFetchMS).toEqual({ 2: expect.any(Number) })
})
