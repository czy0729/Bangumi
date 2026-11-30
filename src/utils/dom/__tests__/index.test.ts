/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:38:02
 *
 * dom 工具: 非 web 环境短路
 */
import { cleanQuery, injectUtils, isMobile, isWindows, measurePerformance } from '../index'

describe('dom 工具', () => {
  it('非 web 环境不做移动端 / 平台判断', () => {
    expect(isMobile()).toBeUndefined()
    expect(isWindows()).toBe(false)
  })

  it('非 web 环境不改写 location', () => {
    expect(cleanQuery()).toBeUndefined()
  })

  it('非 web 环境不注入全局工具', () => {
    const fakeWindow = {}
    ;(globalThis as any).window = fakeWindow

    try {
      injectUtils()
      expect(fakeWindow).not.toHaveProperty('app')
    } finally {
      delete (globalThis as any).window
    }
  })

  it('非 web 环境不执行性能取样', () => {
    const func = jest.fn()
    measurePerformance(func, 3)

    expect(func).not.toHaveBeenCalled()
  })
})
