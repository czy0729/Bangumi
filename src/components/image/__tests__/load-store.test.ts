/*
 * @Author: czy0729
 * @Date: 2026-12-11 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-11 00:00:00
 */
import { createImageLoadStore } from '../load-store'

describe('createImageLoadStore', () => {
  it('初始未加载, markLoaded 只通知一次', () => {
    const store = createImageLoadStore()
    const listener = jest.fn()

    expect(store.getSnapshot()).toBe(false)
    store.subscribe(listener)
    store.markLoaded()
    store.markLoaded()

    expect(store.getSnapshot()).toBe(true)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('reset 后重新加载会再次通知', () => {
    const store = createImageLoadStore()
    const listener = jest.fn()

    store.subscribe(listener)
    store.markLoaded()
    store.reset()
    store.markLoaded()

    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('取消订阅后不再收到通知', () => {
    const store = createImageLoadStore()
    const listener = jest.fn()
    const unsubscribe = store.subscribe(listener)

    unsubscribe()
    store.markLoaded()

    expect(listener).not.toHaveBeenCalled()
  })
})
