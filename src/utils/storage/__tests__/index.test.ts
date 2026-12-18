/*
 * @Author: czy0729
 * @Date: 2026-08-30 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 23:00:00
 *
 * setStorage 延迟序列化与合并行为测试
 *  - mock 底层 getItem/setItem, 使用真实 JSON.stringify
 *  - 周期间隔 mock 为极长 (定时器不参与), 周期 flush 通过直接调用导出的 flushPendingStorage 驱动
 */
jest.mock('../utils', () => ({
  getItem: jest.fn(),
  removeItem: jest.fn(),
  setItem: jest.fn()
}))

jest.mock('../ds', () => ({
  ...jest.requireActual('../ds'),
  // 定时器不参与测试, 周期 flush 由直接调用 flushPendingStorage 驱动
  LAZY_SET_STORAGE_INTERVAL: 3600000
}))

import { CACHE_MAP, PENDING_MAP, SIZE_MAP } from '../ds'
import { flushPendingStorage, getStorage, removeStorage, setStorage } from '../index'
import { getItem, removeItem, setItem } from '../utils'

const LAZY_SET_STORAGE_SIZE = 1024 * 20

const setItemMock = setItem as jest.Mock
const getItemMock = getItem as jest.Mock
const removeItemMock = removeItem as jest.Mock

/** 大于 20KB 阈值的字符串数据 */
const bigData = () => ({ v: 'x'.repeat(LAZY_SET_STORAGE_SIZE + 1024) })

/** 等待 setTimeout(0) 小键 flush 执行 */
const tick = () => new Promise(resolve => setTimeout(resolve, 5))

beforeEach(() => {
  jest.clearAllMocks()
  setItemMock.mockResolvedValue(undefined)
  removeItemMock.mockResolvedValue(undefined)
  CACHE_MAP.clear()
  PENDING_MAP.clear()
  SIZE_MAP.clear()
})

describe('小键', () => {
  it('下一轮事件循环序列化并立即落盘 (脱离调用方同步路径)', async () => {
    setStorage('small', { a: 1 })
    // 登记阶段不落盘
    expect(setItemMock).not.toHaveBeenCalled()

    await tick()

    expect(setItemMock).toHaveBeenCalledTimes(1)
    expect(setItemMock).toHaveBeenCalledWith('small', '{"a":1}')
  })

  it('同 key 连续保存合并为最后一次, 只序列化一次', async () => {
    const stringifySpy = jest.spyOn(JSON, 'stringify')

    setStorage('small', { v: 1 })
    setStorage('small', { v: 2 })
    setStorage('small', { v: 3 })

    await tick()

    expect(setItemMock).toHaveBeenCalledTimes(1)
    expect(setItemMock).toHaveBeenCalledWith('small', '{"v":3}')
    expect(stringifySpy).toHaveBeenCalledTimes(1)
    stringifySpy.mockRestore()
  })

  it('不同 key 各自落盘', async () => {
    setStorage('a', { a: 1 })
    setStorage('b', { b: 2 })

    await tick()

    expect(setItemMock).toHaveBeenCalledTimes(2)
  })
})

describe('大键', () => {
  it('首次保存: tick 时序列化但不落盘, 进 CACHE_MAP 等 flush', async () => {
    setStorage('big', bigData())

    await tick()
    expect(setItemMock).not.toHaveBeenCalled()
    expect(CACHE_MAP.has('big')).toBe(true)

    await flushPendingStorage()
    expect(setItemMock).toHaveBeenCalledWith('big', expect.stringContaining('xxx'))
  })

  it('已知大键的后续保存延迟到周期 flush, 多次保存只序列化一次', async () => {
    const stringifySpy = jest.spyOn(JSON, 'stringify')

    // 首次: 学习为大键
    setStorage('big', bigData())
    await tick()
    await flushPendingStorage()

    stringifySpy.mockClear()

    // 已知大键: 多次保存合并, 直接调用的 flush 才序列化一次
    setStorage('big', { v: 1 })
    setStorage('big', { v: 2 })
    setStorage('big', { v: 3 })
    await tick()
    expect(stringifySpy).not.toHaveBeenCalled()

    await flushPendingStorage()
    expect(stringifySpy).toHaveBeenCalledTimes(1)
    expect(setItemMock).toHaveBeenCalledWith('big', '{"v":3}')
    stringifySpy.mockRestore()
  })

  it('大键变小后在下一个周期自适应回小键路径', async () => {
    setStorage('key', bigData())
    await tick()
    await flushPendingStorage()
    setItemMock.mockClear()

    // 变小: 第一个周期按已知大键处理 (此时学习到新体积), 下次保存即回小键路径
    setStorage('key', { v: 'small' })
    await flushPendingStorage()
    expect(setItemMock).toHaveBeenCalledWith('key', '{"v":"small"}')
    setItemMock.mockClear()

    setStorage('key', { v: 'small2' })
    await tick()
    expect(setItemMock).toHaveBeenCalledWith('key', '{"v":"small2"}')
  })

  it('小键变大后自适应进 CACHE_MAP', async () => {
    setStorage('key', { v: 'small' })
    await tick()
    setItemMock.mockClear()

    setStorage('key', bigData())
    await tick()

    expect(setItemMock).not.toHaveBeenCalled()
    expect(CACHE_MAP.has('key')).toBe(true)
  })
})

describe('removeStorage', () => {
  it('清理待写队列并删除底层数据', async () => {
    setStorage('pending', { a: 1 })
    expect(PENDING_MAP.has('pending')).toBe(true)

    await removeStorage('pending')

    expect(PENDING_MAP.has('pending')).toBe(false)
    expect(removeItemMock).toHaveBeenCalledWith('pending')
    await tick()
    expect(setItemMock).not.toHaveBeenCalled()
  })

  it('清理已序列化的大键缓存', async () => {
    setStorage('big', bigData())
    await tick()
    expect(CACHE_MAP.has('big')).toBe(true)
    expect(SIZE_MAP.has('big')).toBe(true)

    await removeStorage('big')

    expect(CACHE_MAP.has('big')).toBe(false)
    expect(SIZE_MAP.has('big')).toBe(false)
    await flushPendingStorage()
    expect(setItemMock).not.toHaveBeenCalled()
  })

  it('与后续 setStorage 按写队列顺序执行, 新值最终落盘', async () => {
    let resolveRemove!: () => void
    removeItemMock.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          resolveRemove = resolve
        })
    )

    setStorage('order', { v: 'old' })
    const removing = removeStorage('order')
    setStorage('order', { v: 'new' })
    await tick()

    // 删除仍在执行时, 后续写入在队列中等待
    expect(setItemMock).not.toHaveBeenCalled()

    resolveRemove()
    await removing
    await tick()

    expect(removeItemMock).toHaveBeenCalledWith('order')
    expect(setItemMock).toHaveBeenCalledWith('order', '{"v":"new"}')
  })
})

describe('异常', () => {
  it('序列化抛异常 (循环引用) 不炸 flush, 也不落盘', async () => {
    const a: any = {}
    a.self = a
    setStorage('circular', a)

    await tick()
    expect(setItemMock).not.toHaveBeenCalled()
    expect(CACHE_MAP.size).toBe(0)
    expect(PENDING_MAP.size).toBe(0)
  })

  it('key 为空直接忽略', async () => {
    setStorage('', { a: 1 })

    await tick()
    expect(setItemMock).not.toHaveBeenCalled()
  })
})

describe('getStorage', () => {
  it('读取并反序列化', async () => {
    getItemMock.mockResolvedValue('{"a":1}')

    await expect(getStorage('k')).resolves.toEqual({ a: 1 })
  })

  it('解析失败返回 null', async () => {
    getItemMock.mockResolvedValue('not json')

    await expect(getStorage('k')).resolves.toBeNull()
  })
})

describe('写盘失败', () => {
  it('大键写失败保留在队列, 下次 flush 重试', async () => {
    const { logger } = require('@utils/dev') as { logger: { error: jest.Mock } }
    const setItemMock = require('../utils').setItem as jest.Mock

    setItemMock.mockRejectedValueOnce(new Error('disk full'))
    setStorage('fail', bigData())
    await new Promise(resolve => setTimeout(resolve, 5))

    await expect(flushPendingStorage()).resolves.toBeUndefined()
    expect(CACHE_MAP.has('fail')).toBe(true)
    expect(logger.error).toHaveBeenCalled()

    setItemMock.mockClear()
    await flushPendingStorage()
    expect(CACHE_MAP.has('fail')).toBe(false)
  })

  it('失败回调执行期间有新写入时不把旧值放回队列', async () => {
    const setItemMock = require('../utils').setItem as jest.Mock
    let rejectPending!: (error: Error) => void
    setItemMock.mockImplementationOnce(
      () => new Promise<void>((_, reject) => (rejectPending = reject))
    )

    setStorage('race', { v: 'old' })
    await new Promise(resolve => setTimeout(resolve, 5))
    setStorage('race', { v: 'new' })
    rejectPending(new Error('disk full'))
    await Promise.resolve()
    await Promise.resolve()

    expect(CACHE_MAP.has('race')).toBe(false)

    setItemMock.mockClear()
    await flushPendingStorage()
    expect(setItemMock).toHaveBeenLastCalledWith('race', '{"v":"new"}')
  })
})

describe('序列化失败', () => {
  it('记录日志且不向外抛', async () => {
    const { logger } = require('@utils/dev') as { logger: { error: jest.Mock } }
    const spy = jest.spyOn(JSON, 'stringify').mockImplementation(() => {
      throw new Error('cyclic')
    })

    expect(() => setStorage('cyclic', { v: 1 })).not.toThrow()
    await new Promise(resolve => setTimeout(resolve, 5))
    spy.mockRestore()

    expect(logger.error).toHaveBeenCalled()
  })
})

describe('写盘失败重试', () => {
  it('小键写失败转入延迟队列, 下次 flush 重试成功', async () => {
    const { setItem } = require('../utils') as { setItem: jest.Mock }

    setItem.mockRejectedValueOnce(new Error('disk full'))
    setStorage('small', { v: 1 })
    await new Promise(resolve => setTimeout(resolve, 5))

    expect(CACHE_MAP.has('small')).toBe(true)

    setItem.mockClear()
    await flushPendingStorage()

    expect(setItem).toHaveBeenCalledWith('small', '{"v":1}')
    expect(CACHE_MAP.has('small')).toBe(false)
  })
})

describe('写失败与新写入的竞态', () => {
  it('失败重试留下的旧快照会被新写入作废', async () => {
    const setItemMock = require('../utils').setItem as jest.Mock
    let rejectOld!: (error: Error) => void
    setItemMock.mockImplementationOnce(() => new Promise<void>((_, reject) => (rejectOld = reject)))

    setStorage('stale', { v: 'old' })
    await new Promise(resolve => setTimeout(resolve, 5))
    rejectOld(new Error('disk full'))
    // 写队列与 .catch 多一层微任务, 等一轮宏任务再检查
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(CACHE_MAP.has('stale')).toBe(true)

    setStorage('stale', { v: 'new' })
    expect(CACHE_MAP.has('stale')).toBe(false)

    await new Promise(resolve => setTimeout(resolve, 5))
    setItemMock.mockClear()
    await flushPendingStorage()
    expect(setItemMock).not.toHaveBeenCalledWith('stale', '{"v":"old"}')
  })

  it('flush 期间写入的新大值不会被旧写入的删除清掉', async () => {
    const setItemMock = require('../utils').setItem as jest.Mock
    let resolveOld!: () => void
    let resolveNew!: () => void
    setItemMock.mockImplementationOnce(() => new Promise<void>(resolve => (resolveOld = resolve)))
    setItemMock.mockImplementationOnce(() => new Promise<void>(resolve => (resolveNew = resolve)))

    const newValue = { v: 'y'.repeat(LAZY_SET_STORAGE_SIZE + 1024) }
    setStorage('big-race', bigData())
    const flushingOld = flushPendingStorage()
    await new Promise(resolve => setTimeout(resolve, 0))

    setStorage('big-race', newValue)
    const flushingNew = flushPendingStorage()
    await new Promise(resolve => setTimeout(resolve, 0))

    // 新值已进入 CACHE_MAP, 旧写入成功不能把它删掉
    expect(CACHE_MAP.get('big-race')).toBe(JSON.stringify(newValue))
    resolveOld()
    await flushingOld
    expect(CACHE_MAP.get('big-race')).toBe(JSON.stringify(newValue))

    resolveNew()
    await flushingNew
    expect(CACHE_MAP.has('big-race')).toBe(false)
  })
})
