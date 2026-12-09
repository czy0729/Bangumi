/*
 * @Author: czy0729
 * @Date: 2026-12-10 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-10 00:00:00
 *
 * InView 触发区判定逻辑
 */
import { getInViewContentMode, isInViewFastPath, isInViewVisible } from '../utils'

/** preDistance = window.height * 0.5 */
const PRE_DISTANCE = 500

describe('isInViewVisible', () => {
  it('未达到提前渲染区域不展示', () => {
    expect(isInViewVisible(0, 1000, PRE_DISTANCE)).toBe(false)
  })

  it('恰好进入提前渲染区域时展示', () => {
    expect(isInViewVisible(500, 1000, PRE_DISTANCE)).toBe(true)
  })

  it('超过触发 y 时展示', () => {
    expect(isInViewVisible(600, 1000, PRE_DISTANCE)).toBe(true)
  })

  it('visibleBottom 未启用时不展示', () => {
    expect(isInViewVisible(undefined, 1000, PRE_DISTANCE)).toBe(false)
    expect(isInViewVisible(false, 1000, PRE_DISTANCE)).toBe(false)
  })
})

describe('isInViewFastPath', () => {
  const base = { web: false, hasState: true, hasVisibleBottom: true, keepMounted: false, index: 9 }

  it('Web / 无 state / 无 visibleBottom 直接 fast path', () => {
    expect(isInViewFastPath({ ...base, web: true })).toBe(true)
    expect(isInViewFastPath({ ...base, hasState: false })).toBe(true)
    expect(isInViewFastPath({ ...base, hasVisibleBottom: false })).toBe(true)
  })

  it('前 8 项 fast path, 第 8 项起正常懒渲染', () => {
    expect(isInViewFastPath({ ...base, index: 7 })).toBe(true)
    expect(isInViewFastPath({ ...base, index: 8 })).toBe(false)
    expect(isInViewFastPath({ ...base, index: undefined })).toBe(false)
  })

  it('keepMounted 时前 8 项也不走 fast path', () => {
    expect(isInViewFastPath({ ...base, index: 7, keepMounted: true })).toBe(false)
  })
})

describe('getInViewContentMode', () => {
  it('fast path 直接返回 children 模式', () => {
    expect(getInViewContentMode(true, true, false)).toBe('fast')
  })

  it('keepMounted 始终走 context', () => {
    expect(getInViewContentMode(false, true, false)).toBe('context')
    expect(getInViewContentMode(false, true, true)).toBe('context')
  })

  it('普通模式按 shown 决定 children / hidden', () => {
    expect(getInViewContentMode(false, false, true)).toBe('children')
    expect(getInViewContentMode(false, false, false)).toBe('hidden')
  })
})
