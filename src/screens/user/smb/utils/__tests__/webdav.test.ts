/*
 * @Author: czy0729
 * @Date: 2026-12-08 14:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 19:30:00
 *
 * webDAV 列表: 参数异常时也必须 settle
 */
jest.mock('@utils/thirdParty/webdav', () => ({
  getDirectoryContents: jest.fn()
}))

jest.mock('@utils', () => ({
  alert: jest.fn(),
  asc: (a: string, b: string) => (a > b ? 1 : a < b ? -1 : 0),
  desc: (a: string, b: string) => (a > b ? -1 : a < b ? 1 : 0),
  info: jest.fn(),
  loading: jest.fn(() => jest.fn())
}))

jest.mock('@utils/fetch', () => ({
  queue: (tasks: (() => Promise<unknown>)[]) => Promise.all(tasks.map(task => task()))
}))

import { WEBDAV_CONNECT_DELAY, webDAVList } from '../webdav'

describe('webDAVList', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('path 缺失时返回空数组而不是一直挂起', async () => {
    const promise = webDAVList({ ip: '127.0.0.1', sharedFolder: 'dav' })

    jest.advanceTimersByTime(WEBDAV_CONNECT_DELAY)
    await Promise.resolve()

    await expect(promise).resolves.toEqual([])
  })

  it('path 为空串时同样返回空数组', async () => {
    const promise = webDAVList({ ip: '127.0.0.1', sharedFolder: 'dav', path: '' })

    jest.advanceTimersByTime(WEBDAV_CONNECT_DELAY)
    await Promise.resolve()

    await expect(promise).resolves.toEqual([])
  })
})
