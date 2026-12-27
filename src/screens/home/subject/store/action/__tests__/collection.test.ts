/*
 * @Author: czy0729
 * @Date: 2026-12-28 16:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 16:00:00
 *
 * 删除回查与章节更新反馈
 */
import { collectionStore, userStore } from '@stores'
import { feedback } from '@utils'
import { t } from '@utils/fetch'
import Collection from '../collection'

jest.mock('../social', () => ({ __esModule: true, default: class {} }))
jest.mock('../../../ds', () => ({ COMPONENT: 'Subject' }))
jest.mock('@stores', () => ({
  userStore: {
    myUserId: 7,
    doEraseCollection: jest.fn(),
    removeCollection: jest.fn(),
    doUpdateEpStatus: jest.fn()
  },
  collectionStore: {
    fetchCollection: jest.fn(),
    removeCollection: jest.fn(),
    removeStatus: jest.fn()
  }
}))
jest.mock('@constants', () => ({
  COLLECTION_STATUS: [{ value: 'do' }],
  MODEL_EP_STATUS: { getValue: () => 'watched' }
}))
jest.mock('@utils', () => ({ info: jest.fn(), sleep: async () => {}, feedback: jest.fn() }))
jest.mock('@utils/fetch', () => ({ t: jest.fn() }))
jest.mock('@utils/webhooks', () => ({}))

const erase = userStore.doEraseCollection as jest.Mock
const read = collectionStore.fetchCollection as jest.Mock
const absent = { code: 400, error: 'Nothing found' }
const exists = {
  user: { id: 7 },
  status: { type: 'do' },
  tag: [],
  comment: '',
  rating: 0,
  private: 0
}
let $: any
beforeEach(() => {
  jest.clearAllMocks()
  erase.mockReset().mockImplementation(async (_args, success) => success())
  read.mockReset()
  $ = Object.assign(new (Collection as any)(), {
    state: { disabled: false },
    setState: patch => Object.assign($.state, patch),
    subjectId: 1,
    subjectFormHTML: { formhash: 'abc' },
    userProgress: { _loaded: 1 },
    prepareEpsFlip: jest.fn(),
    refreshProgress: jest.fn()
  })
})

describe('doEraseCollection', () => {
  it.each([
    undefined,
    null,
    {},
    { status: {} },
    { code: 401, error: 'invalid_token' },
    { code: 400, error: 'Bad request' },
    exists
  ])('回查 %j 不能确认删除，保留本地', async result => {
    read.mockResolvedValue(result)
    await $.doEraseCollection()
    expect(collectionStore.removeCollection).not.toHaveBeenCalled()
    expect(collectionStore.removeStatus).not.toHaveBeenCalled()
    expect(userStore.removeCollection).not.toHaveBeenCalled()
    expect(feedback).not.toHaveBeenCalled()
    expect(t).not.toHaveBeenCalled()
    expect($.state.disabled).toBe(false)
  })

  it('锁覆盖 XHR 和两次回查，确认未收藏后才删一次', async () => {
    let done: () => void
    erase.mockImplementation(async (_args, _success, fail) => {
      done = fail
    })
    let resolve: (data: unknown) => void
    const pending = new Promise(next => {
      resolve = next
    })
    read.mockResolvedValueOnce(exists).mockReturnValueOnce(pending)
    const submitted = $.doEraseCollection()
    await $.doEraseCollection()
    expect(erase).toHaveBeenCalledTimes(1)
    expect(read).not.toHaveBeenCalled()
    done()
    await pendingRead()
    expect(read).toHaveBeenCalledTimes(2)
    expect($.state.disabled).toBe(true)
    expect(collectionStore.removeCollection).not.toHaveBeenCalled()
    resolve(absent)
    await submitted
    expect($.state.disabled).toBe(false)
    expect(collectionStore.removeCollection).toHaveBeenCalledWith(1)
    expect(collectionStore.removeStatus).toHaveBeenCalledWith(1)
    expect(userStore.removeCollection).toHaveBeenCalledTimes(1)
    expect(feedback).toHaveBeenCalledTimes(1)
  })
})

function pendingRead() {
  return new Promise<void>(resolve => setImmediate(resolve))
}

it('长按章节更新只有明确成功才翻转和刷新', async () => {
  const update = userStore.doUpdateEpStatus as jest.Mock
  update.mockReset().mockResolvedValueOnce(false).mockResolvedValueOnce(true)
  await $.doEpsLongPress({ id: 1 })
  expect($.prepareEpsFlip).not.toHaveBeenCalled()
  expect($.refreshProgress).not.toHaveBeenCalled()
  expect(feedback).not.toHaveBeenCalled()
  await $.doEpsLongPress({ id: 1 })
  expect($.prepareEpsFlip).toHaveBeenCalledTimes(1)
  expect($.refreshProgress).toHaveBeenCalledTimes(1)
  expect(feedback).toHaveBeenCalledTimes(1)
})
