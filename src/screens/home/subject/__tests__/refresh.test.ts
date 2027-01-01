/*
 * @Author: czy0729
 * @Date: 2026-12-30 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 00:00:00
 *
 * 核心刷新、半屏触发和吐槽补拉
 */
import { subjectStore, uiStore } from '@stores'
import ScreenSubject from '../store'

jest.mock('../store/action', () => jest.requireActual('../store/action/ui'))
jest.mock('../store/fetch/extend', () => ({
  __esModule: true,
  default: class {
    entry = 0
  }
}))
jest.mock('../store/ds', () => ({ RESET_STATE: { focused: false }, EXCLUDE_STATE: {} }))
jest.mock('../throttle', () => ({ THROTTLE: { init: { ttl: 900 } } }))
jest.mock('../../../user/origin-setting/utils', () => ({}))
jest.mock('@components/cover/utils', () => ({}))
jest.mock('@components/header-v2/utils', () => ({ getHeaderFixed: () => null }))
jest.mock('@constants', () => ({ SHARE_MODE: true }))
jest.mock('@utils', () => ({
  getTimestamp: () => 100,
  updateVisibleBottom: jest.fn(),
  debounce: (fn: unknown) => fn
}))
jest.mock('@utils/bucket', () => ({ getBucketId: () => 1 }))
jest.mock('@utils/thirdParty/open-cc', () => ({}))
jest.mock('@utils/throttle', () => jest.requireActual('@utils/throttle/timer'))
jest.mock('@utils/fetch', () => jest.requireActual('@utils/utils/queue'))
jest.mock('@stores', () => ({
  _: { window: { height: 800 } },
  uiStore: { closeLikesGrid: jest.fn() },
  rakuenStore: { syncEpReplied: async () => {} },
  subjectStore: {
    init: async () => {},
    subjectComments: () => ({ pagination: { page: 1 }, _loaded: false }),
    fetchSubjectComments: jest.fn()
  }
}))

function deferred() {
  let resolve: () => void
  let reject: (reason?: unknown) => void
  const promise = new Promise<void>((done, fail) => {
    resolve = done
    reject = fail
  })
  return { promise, resolve, reject }
}

function setup() {
  const state = { focused: true, _loaded: 90, filterVersion: false, filterStatus: '' }
  const $ = Object.assign(new ScreenSubject(), {
    state,
    setState: patch => Object.assign(state, patch),
    subject: {},
    subjectId: 1,
    showComment: [true, true],
    getStorageOnce: async () => ({}),
    fetchSubjectFromOSS: async () => {},
    fetchSubject: jest.fn(async () => ({})),
    fetchSubjectFromHTML: jest.fn(async () => {}),
    fetchThirdParty: jest.fn(async () => {}),
    fetchAnitabi: jest.fn(),
    fetchRec: jest.fn(),
    fetchTrackComments: jest.fn(),
    fetchVIB: jest.fn(),
    fetchFriendsRating: jest.fn(),
    fetchEpsData: jest.fn(),
    fetchPicTotal: jest.fn(),
    fetchSnapshot: jest.fn(),
    fetchGameDuration: jest.fn(),
    updateCommentsThirdParty: jest.fn(),
    log: jest.fn()
  })
  Object.assign($, { throttle: { cooling: async () => true } })
  const scroll = (y: number) =>
    $.onScroll({ nativeEvent: { contentOffset: { y } } } as Parameters<typeof $.onScroll>[0])
  return { $, scroll }
}

const comments = subjectStore.fetchSubjectComments as jest.Mock
beforeEach(() => {
  jest.useFakeTimers()
  comments.mockReset().mockResolvedValue({})
})
afterEach(() => {
  jest.useRealTimers()
})

describe('ScreenSubject', () => {
  it('首屏滚动立即关闭贴贴', () => {
    const { scroll } = setup()
    jest.mocked(uiStore.closeLikesGrid).mockClear()
    scroll(10)
    expect(uiStore.closeLikesGrid).toHaveBeenCalledTimes(1)
  })

  it('顶部刷新共用请求，等待 HTML，不等第三方和滚动', async () => {
    const { $, scroll } = setup()
    const html = deferred()
    const third = deferred()
    $.fetchSubjectFromHTML.mockReturnValue(html.promise)
    $.fetchThirdParty.mockReturnValue(third.promise)
    const refresh = $.onHeaderRefresh()
    expect($.onHeaderRefresh()).toBe(refresh)
    const done = jest.fn()
    void refresh.then(done)
    await jest.advanceTimersByTimeAsync(0)
    expect(done).not.toHaveBeenCalled()
    html.resolve()
    await expect(refresh).resolves.toBe(true)
    expect(jest.getTimerCount()).toBe(0)
    scroll(401)
    scroll(0)
    expect($.fetchRec).not.toHaveBeenCalled()
    third.resolve()
    await jest.advanceTimersByTimeAsync(0)
    scroll(500)
    expect($.fetchRec).toHaveBeenCalledTimes(1)
    expect(comments).toHaveBeenCalledTimes(1)
  })

  it('上游先完成时只在越界后启动，主动补拉不与半屏重复', async () => {
    const { $, scroll } = setup()
    await $.onHeaderRefresh()
    await jest.advanceTimersByTimeAsync(1000)
    expect($.fetchRec).not.toHaveBeenCalled()
    expect(jest.getTimerCount()).toBe(0)
    $.ensureComments()
    await jest.advanceTimersByTimeAsync(0)
    scroll(400)
    await jest.advanceTimersByTimeAsync(0)
    expect($.fetchRec).toHaveBeenCalledTimes(1)
    expect(comments).toHaveBeenCalledTimes(1)
  })

  it('刷新替换和页面重进后，旧第三方回调不能再调度', async () => {
    const { $, scroll } = setup()
    const old = deferred()
    const next = deferred()
    $.fetchThirdParty.mockReturnValueOnce(old.promise).mockReturnValueOnce(next.promise)
    await $.onHeaderRefresh()
    await $.onHeaderRefresh()
    scroll(500)
    old.resolve()
    await jest.advanceTimersByTimeAsync(0)
    expect($.fetchRec).not.toHaveBeenCalled()
    $.unmount()
    await $.init()
    scroll(500)
    next.resolve()
    await jest.advanceTimersByTimeAsync(0)
    expect($.fetchRec).not.toHaveBeenCalled()
    expect($.fetchSnapshot).not.toHaveBeenCalled()
    expect($.fetchSubject).toHaveBeenCalledTimes(2)
    $.ensureComments()
    expect(comments).toHaveBeenCalledTimes(1)
  })

  it('核心失败后可再次刷新，已过半屏无需再次滚动', async () => {
    const { $, scroll } = setup()
    scroll(450)
    $.fetchSubject.mockRejectedValueOnce(new Error('offline'))
    await expect($.onHeaderRefresh()).resolves.toBe(false)
    await expect($.onHeaderRefresh()).resolves.toBe(true)
    await jest.advanceTimersByTimeAsync(0)
    expect($.fetchRec).toHaveBeenCalledTimes(1)
  })

  it('同页复用，刷新与分页按序执行', async () => {
    const { $ } = setup()
    const first = deferred()
    comments.mockReturnValueOnce(first.promise as never)
    const page = $.fetchSubjectComments()
    expect($.fetchSubjectComments()).toBe(page)
    const refresh = $.fetchSubjectComments(true)
    expect(refresh).not.toBe(page)
    expect(comments).toHaveBeenCalledTimes(1)
    first.resolve()
    await Promise.all([page, refresh])
    expect(comments).toHaveBeenCalledTimes(2)
    expect(comments.mock.calls[0][1]).toBe(false)
    expect(comments.mock.calls[1][1]).toBe(true)
  })

  it('同 key 请求在执行中或排队中均复用', async () => {
    const { $ } = setup()
    const first = deferred()
    comments.mockReturnValueOnce(first.promise as never)
    const page = $.fetchSubjectComments()
    const refresh = $.fetchSubjectComments(true)
    expect($.fetchSubjectComments()).toBe(page)
    expect($.fetchSubjectComments(true)).toBe(refresh)
    expect(comments).toHaveBeenCalledTimes(1)
    first.resolve()
    await Promise.all([page, refresh])
    expect(comments).toHaveBeenCalledTimes(2)
  })

  it('卸载后旧评论回调不干扰重进页面的队列', async () => {
    const { $ } = setup()
    const old = deferred()
    const freshFirst = deferred()
    comments
      .mockReturnValueOnce(old.promise as never)
      .mockReturnValueOnce(freshFirst.promise as never)
    const stale = $.fetchSubjectComments()
    const staleQueued = $.fetchSubjectComments(true)
    expect(comments).toHaveBeenCalledTimes(1)

    $.unmount()
    await $.init()
    const fresh = $.fetchSubjectComments(true)
    const freshQueued = $.fetchSubjectComments()
    old.resolve()
    await jest.advanceTimersByTimeAsync(0)
    expect(comments).toHaveBeenCalledTimes(2)

    freshFirst.resolve()
    await Promise.all([stale, staleQueued, fresh, freshQueued])
    expect(comments).toHaveBeenCalledTimes(3)
  })

  it('后入队请求失败不影响先入队请求的第三方评论更新', async () => {
    const { $ } = setup()
    const first = deferred()
    const second = deferred()
    comments
      .mockReturnValueOnce(first.promise as never)
      .mockReturnValueOnce(second.promise as never)
    const page = $.fetchSubjectComments()
    const refresh = $.fetchSubjectComments(true)
    first.resolve()
    await jest.advanceTimersByTimeAsync(0)
    expect($.updateCommentsThirdParty).toHaveBeenCalledTimes(1)

    second.reject(new Error('offline'))
    await expect(refresh).rejects.toThrow('offline')
    await page
  })
})
