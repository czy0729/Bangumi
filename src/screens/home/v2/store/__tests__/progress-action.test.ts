/*
 * @Author: czy0729
 * @Date: 2026-12-28 12:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 *
 * 首页与条目页进度提交边界
 */
jest.mock('../action/ui', () => class {})
jest.mock('../ds', () => ({ NAMESPACE: 'Home' }))
jest.mock('../../../subject/store/action/collection', () => class {})
jest.mock('../../../subject/ds', () => ({ COMPONENT: 'Subject' }))
jest.mock('@stores/rakuen/common', () => ({}))
jest.mock('@stores', () => ({
  userStore: {
    doUpdateEpStatus: jest.fn(),
    doUpdateSubjectWatched: jest.fn(),
    fetchCollectionSingle: jest.fn()
  },
  collectionStore: { doUpdateSubjectEp: jest.fn() }
}))
jest.mock('@utils', () => ({
  ...jest.requireActual('@utils/thirdParty/html'),
  fixedSubjectInfo: (info: string) => info,
  feedback: jest.fn(),
  info: jest.fn()
}))
jest.mock('@utils/webhooks', () => ({ webhookEp: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@constants', () => ({ MODEL_EP_STATUS: { getValue: () => 'watched' } }))

import { collectionStore, userStore } from '@stores'
import { cheerioSubjectFromHTML } from '@stores/subject/common'
import { feedback } from '@utils'
import { webhookEp } from '@utils/webhooks'
import Subject from '../../../subject/store/action/progress'
import Home from '../action/progress'

import type { Ep } from '@stores/subject/types'

const item = { id: 51, sort: 14, type: 0 } as Ep
const eps = [item, { id: 50, sort: 13, type: 0 }]
const empty = { subject_id: 1, eps: [] }

function home() {
  return Object.assign(new Home(), {
    fetchUserProgress: jest.fn().mockResolvedValue(empty),
    nextWatchEp: jest.fn().mockReturnValue(item),
    itemState: () => ({ expand: false }),
    prepareEpsFlip: jest.fn(),
    userProgress: () => ({ _loaded: 1 }),
    subject: () => ({ eps }),
    collectionMap: { 1: { ep_status: 2, vol_status: 0 } }
  })
}

function subject() {
  return Object.assign(new Subject(), {
    subjectId: 1,
    rawEps: eps,
    state: { chap: '', vol: '', watchedEps: '' },
    refreshProgress: jest.fn(),
    prepareEpsFlip: jest.fn(),
    doUpdateEp: jest.fn()
  })
}

beforeEach(() => {
  jest.resetAllMocks()
  jest.mocked(userStore.doUpdateEpStatus).mockResolvedValue(true)
  jest.mocked(userStore.doUpdateSubjectWatched).mockResolvedValue(true)
})

describe('doWatchedNextEp', () => {
  it('前置刷新失败、目标改变或已没有目标均不提交，解锁后可重试', async () => {
    const $ = home()
    $.fetchUserProgress.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error())
    $.nextWatchEp.mockReturnValueOnce({ id: 52 }).mockReturnValueOnce({})
    for (let i = 0; i < 4; i++) await $.doWatchedNextEp(1, 51)
    expect(userStore.doUpdateEpStatus).not.toHaveBeenCalled()
    expect($.prepareEpsFlip).not.toHaveBeenCalled()
    await $.doWatchedNextEp(1, 51)
    expect(userStore.doUpdateEpStatus).toHaveBeenCalledWith({ id: 51, status: 'watched' })
    expect(userStore.fetchCollectionSingle).toHaveBeenCalledWith(1)
    expect(webhookEp).toHaveBeenCalledTimes(1)
  })

  it('同一条目并发点击只提交一次，失败后不反馈且可重试', async () => {
    const $ = home()
    jest.mocked(userStore.doUpdateEpStatus).mockResolvedValueOnce(false)
    await Promise.all([$.doWatchedNextEp(1, 51), $.doWatchedNextEp('1', 51)])
    expect(userStore.doUpdateEpStatus).toHaveBeenCalledTimes(1)
    expect($.fetchUserProgress).toHaveBeenCalledTimes(1)
    expect(userStore.fetchCollectionSingle).not.toHaveBeenCalled()
    expect(feedback).not.toHaveBeenCalled()
    expect(webhookEp).not.toHaveBeenCalled()
    await $.doWatchedNextEp(1, 51)
    expect(feedback).toHaveBeenCalledTimes(1)
  })
})

describe('doUpdateSubjectWatched', () => {
  it('两页都只提交目标在完整正篇中的位置，目标缺失时不请求', async () => {
    const h = home()
    const s = subject()
    const missing = { ...item, id: 52 }
    await h.doUpdateSubjectWatched(missing, 1)
    await s.doUpdateSubjectWatched(missing)
    expect(userStore.doUpdateSubjectWatched).not.toHaveBeenCalled()
    await h.doUpdateSubjectWatched(item, 1)
    await s.doUpdateSubjectWatched(item)
    expect(jest.mocked(userStore.doUpdateSubjectWatched).mock.calls).toEqual([
      [{ subjectId: 1, sort: 2 }],
      [{ subjectId: 1, sort: 2 }]
    ])
  })

  it('单集与批量请求未确认时，两页均不刷新、不翻转、不推送', async () => {
    const h = home()
    const s = subject()
    jest.mocked(userStore.doUpdateEpStatus).mockResolvedValue(false)
    jest.mocked(userStore.doUpdateSubjectWatched).mockRejectedValue(new Error())
    await h.doUpdateEpStatus('看过', item, 1)
    await s.doUpdateEpStatus('看过', item)
    await h.doEpsLongPress(item, 1)
    await h.doUpdateSubjectWatched(item, 1)
    await s.doUpdateSubjectWatched(item)
    expect(userStore.doUpdateEpStatus).toHaveBeenCalledTimes(3)
    expect(userStore.doUpdateSubjectWatched).toHaveBeenCalledTimes(2)
    expect(h.fetchUserProgress).not.toHaveBeenCalled()
    expect(s.refreshProgress).not.toHaveBeenCalled()
    expect(h.prepareEpsFlip).not.toHaveBeenCalled()
    expect(s.prepareEpsFlip).not.toHaveBeenCalled()
    expect(feedback).not.toHaveBeenCalled()
    expect(webhookEp).not.toHaveBeenCalled()
  })
})

describe('doUpdateBookEp', () => {
  it('书籍页面缺少输入框时返回空值，明确的零与缺失区分', () => {
    const html =
      '<div id="headerSubject"><input id="watched_vols" value="0"></div><div id="footer">'
    expect(cheerioSubjectFromHTML(html)).toMatchObject({
      watchedEps: '',
      book: { chap: '', vol: '0' }
    })
  })

  it('空输入不提交，明确填 0 时保留零且不补另一个字段', async () => {
    const $ = subject()
    await $.doUpdateBookEp()
    await $.doUpdateNext('chap')
    await $.doUpdateSubjectEp()
    expect($.doUpdateEp).not.toHaveBeenCalled()
    $.state.vol = '0'
    await $.doUpdateBookEp()
    expect($.doUpdateEp).toHaveBeenCalledWith({ eps: undefined, vol: '0' }, true)
    $.state.chap = '3'
    await $.doUpdateNext('vol')
    expect($.doUpdateEp).toHaveBeenLastCalledWith({ vol: 1 }, true)
  })

  it('首页只提交本次加一字段，跳号或旧进度不提交', () => {
    const $ = home()
    $.doUpdateNext(1, 9, 0)
    $.doUpdateNext(1, 3, 1)
    $.doUpdateNext(1, 3, 0)
    expect(collectionStore.doUpdateSubjectEp).toHaveBeenCalledTimes(1)
    expect(collectionStore.doUpdateSubjectEp).toHaveBeenCalledWith(
      { subjectId: 1, watchedEps: 3, watchedVols: undefined },
      expect.any(Function)
    )
  })
})
