/*
 * @Author: czy0729
 * @Date: 2026-12-07 11:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 11:00:00
 *
 * 请求层纯函数: cookie 规范化、GET 地址拼接与响应兜底
 */
import { buildGetUrl, normalizeCookieTime, safe, safeCookie } from '../utils'

describe('safeCookie', () => {
  it('去掉 undefined 片段并规范分隔', () => {
    expect(safeCookie('a=1; undefined; b=2')).toBe('a=1; b=2')
  })

  it('空值原样返回', () => {
    expect(safeCookie('')).toBe('')
  })
})

describe('normalizeCookieTime', () => {
  it('chii_cookietime=0 改成 2592000', () => {
    expect(normalizeCookieTime('chii_cookietime=0')).toBe('chii_cookietime=2592000')
  })

  it('缺少 chii_cookietime 时补上', () => {
    expect(normalizeCookieTime('a=1')).toBe('a=1; chii_cookietime=2592000;')
  })

  it('已有 2592000 时不再重复追加', () => {
    expect(normalizeCookieTime('chii_cookietime=2592000')).toBe('chii_cookietime=2592000')
  })

  it('空值原样返回', () => {
    expect(normalizeCookieTime('')).toBe('')
  })
})

describe('buildGetUrl', () => {
  it('没有查询串时用 ? 拼接', () => {
    expect(buildGetUrl('https://bgm.tv/x', { a: 1 })).toBe('https://bgm.tv/x?a=1')
  })

  it('已有查询串时用 & 拼接', () => {
    expect(buildGetUrl('https://bgm.tv/x?b=2', { a: 1 })).toBe('https://bgm.tv/x?b=2&a=1')
  })
})

describe('safe', () => {
  it('嵌套 null 归一为空字符串', () => {
    expect(safe({ a: null, b: { c: null } })).toEqual({ a: '', b: { c: '' } })
  })

  it('非对象原样返回', () => {
    expect(safe(null as unknown as Record<string, unknown>)).toBe('')
    expect(safe('x' as unknown as Record<string, unknown>)).toBe('x')
  })
})
