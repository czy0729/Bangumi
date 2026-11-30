/*
 * @Author: czy0729
 * @Date: 2026-11-30 09:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 09:00:00
 *
 * 头像/背景图源替换与随机抽样
 */
import { HOST_DOGE } from '@constants'
import { AVATARS, BGS } from '../ds'
import { fixedRemote, randomAvatars } from '../index'

describe('randomAvatars', () => {
  it('默认返回 15 个不重复头像 URL', () => {
    const arr = randomAvatars()
    expect(arr).toHaveLength(15)
    expect(new Set(arr).size).toBe(15)
  })

  it('URL 前缀为 p.sda1.dev 且文件名来自头像池', () => {
    randomAvatars(3).forEach(url => {
      expect(url).toMatch(/^https:\/\/p\.sda1\.dev\/6\//)
      expect(AVATARS.some(item => url.includes(item))).toBe(true)
    })
  })

  it('取满整个头像池仍不重复', () => {
    const arr = randomAvatars(AVATARS.length)
    expect(arr).toHaveLength(AVATARS.length)
    expect(new Set(arr).size).toBe(AVATARS.length)
  })

  it('n 超出头像池大小时按池大小钳制', () => {
    const arr = randomAvatars(AVATARS.length + 20)
    expect(arr).toHaveLength(AVATARS.length)
    expect(new Set(arr).size).toBe(AVATARS.length)
  })

  it('小数向下取整, 非正数与 NaN 返回空数组', () => {
    expect(randomAvatars(2.5)).toHaveLength(2)
    expect(randomAvatars(0)).toEqual([])
    expect(randomAvatars(-1)).toEqual([])
    expect(randomAvatars(NaN)).toEqual([])
  })
})

describe('fixedRemote', () => {
  it('非字符串原样返回', () => {
    expect(fixedRemote(123 as any)).toBe(123)
    expect(fixedRemote(null as any)).toBe(null)
  })

  it('命中头像池的 URL 替换为 DOGE 域头像路径', () => {
    const src = `https://p.sda1.dev/6/${AVATARS[0]}.jpg`
    const last = AVATARS[0].split('/').pop()
    expect(fixedRemote(src, true)).toBe(`${HOST_DOGE}/avatars/${last}.jpg`)
  })

  it('未命中头像池原样返回', () => {
    const src = 'https://lain.bgm.tv/pic/user/l/icon.jpg'
    expect(fixedRemote(src, true)).toBe(src)
  })

  it('命中 BGS 的文件名替换为 DOGE 域背景路径', () => {
    const src = `https://lain.bgm.tv/pic/user/cover/${BGS[0]}`
    expect(fixedRemote(src)).toBe(`${HOST_DOGE}/bgs/${BGS[0]}`)
  })

  it('未命中 BGS 原样返回', () => {
    const src = 'https://lain.bgm.tv/pic/user/cover/other.jpg'
    expect(fixedRemote(src)).toBe(src)
  })
})
