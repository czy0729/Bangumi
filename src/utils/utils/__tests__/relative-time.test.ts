/*
 * @Author: czy0729
 * @Date: 2026-11-30 08:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 08:00:00
 *
 * 相对时间: 展示与反向解析互为镜像
 */
import { lastDate, relativeEnToEpoch, relativeToEpoch } from '../relative-time'

describe('lastDate', () => {
  const now = Date.now()

  it('空值返回刚刚', () => {
    expect(lastDate(0)).toBe('刚刚')
    expect(lastDate('')).toBe('刚刚')
  })

  it('未来时间与不足一个单位返回刚刚', () => {
    expect(lastDate(now / 1000 + 60)).toBe('刚刚')
    expect(lastDate(now / 1000 - 5)).toBe('刚刚')
  })

  it('simple 模式只取第一个命中单位', () => {
    expect(lastDate(now / 1000 - 3 * 86400 - 15 * 3600)).toBe('3天前')
    expect(lastDate(now / 1000 - 60 * 60)).toBe('1时前')
    expect(lastDate(now / 1000 - 90)).toBe('1分前')
  })

  it('非 simple 模式聚合两个单位', () => {
    expect(lastDate(now / 1000 - 3 * 86400 - 15 * 3600, false)).toBe('3天15时前')
    expect(lastDate(now / 1000 - 365 * 86400 - 30 * 86400, false)).toBe('1年1月前')
  })

  it('7 天归为 1 周', () => {
    expect(lastDate(now / 1000 - 7 * 86400)).toBe('1周前')
  })

  it('includeSeconds 补充秒单位, 默认不含', () => {
    expect(lastDate(now / 1000 - 45, true, true)).toBe('45秒前')
    expect(lastDate(now / 1000 - 45)).toBe('刚刚')
  })

  it('字符串时间戳按秒解析', () => {
    expect(lastDate(String(Math.floor(now / 1000) - 120))).toBe('2分前')
  })
})

describe('relativeToEpoch', () => {
  const loaded = 1700000000

  it('不含「前」返回 undefined', () => {
    expect(relativeToEpoch('刚刚', loaded)).toBeUndefined()
    expect(relativeToEpoch('2026-11-30', loaded)).toBeUndefined()
  })

  it('单单位换算', () => {
    expect(relativeToEpoch('3天前', loaded)).toBe(loaded - 3 * 86400)
    expect(relativeToEpoch('1时前', loaded)).toBe(loaded - 3600)
  })

  it('多单位累加', () => {
    expect(relativeToEpoch('3天15时前', loaded)).toBe(loaded - (3 * 86400 + 15 * 3600))
    expect(relativeToEpoch('1年2月前', loaded)).toBe(
      loaded - (365 * 86400 + 2 * 30 * 86400)
    )
  })

  it('剥离首个「 · 」起的全部后缀', () => {
    expect(relativeToEpoch('5分前 · 动态', loaded)).toBe(loaded - 5 * 60)
    expect(relativeToEpoch('5分前 · A · B', loaded)).toBe(loaded - 5 * 60)
  })
})

describe('relativeEnToEpoch', () => {
  const loaded = 1700000000

  it('不含 ago 返回 undefined', () => {
    expect(relativeEnToEpoch('just now', loaded)).toBeUndefined()
  })

  it('剥离 ... 前缀并多单位累加', () => {
    expect(relativeEnToEpoch('...1h 2m ago', loaded)).toBe(loaded - 3720)
    expect(relativeEnToEpoch('1d 3h 2m ago', loaded)).toBe(
      loaded - (86400 + 3 * 3600 + 120)
    )
  })

  it('mo 不误匹配 m', () => {
    expect(relativeEnToEpoch('1mo 2m ago', loaded)).toBe(loaded - (30 * 86400 + 120))
  })

  it('单位后跟字母的未知格式返回 undefined', () => {
    expect(relativeEnToEpoch('3min ago', loaded)).toBeUndefined()
  })
})

describe('往返一致性', () => {
  it('lastDate 产出可被 relativeToEpoch 还原', () => {
    const loaded = Math.floor(Date.now() / 1000)
    const offset = 3 * 86400 + 15 * 3600
    expect(relativeToEpoch(lastDate(loaded - offset, false), loaded)).toBe(
      loaded - offset
    )
  })
})
