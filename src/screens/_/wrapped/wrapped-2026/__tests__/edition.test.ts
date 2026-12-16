/*
 * @Author: czy0729
 * @Date: 2026-12-16 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-16 00:00:00
 */
import { WRAPPED_BASE_URI, WRAPPED_EDITION, getWrappedUri, isWrappedUri } from '..'

const base = WRAPPED_BASE_URI.replace(/\/$/, '')

describe('社区年鉴地址', () => {
  it('已登录拼接用户报告地址, 未登录返回首页', () => {
    expect(getWrappedUri('1')).toBe(`${WRAPPED_BASE_URI}u/1`)
    expect(getWrappedUri('')).toBe(WRAPPED_BASE_URI)
    expect(getWrappedUri('0')).toBe(WRAPPED_BASE_URI)
  })

  it('识别同源地址', () => {
    expect(isWrappedUri(`${WRAPPED_BASE_URI}u/1`)).toBe(true)
    expect(isWrappedUri(WRAPPED_BASE_URI)).toBe(true)
    expect(isWrappedUri(`${base}/`)).toBe(true)
    expect(isWrappedUri(`${base}/2025/u/1`)).toBe(true)
    expect(isWrappedUri('https://example.com/award/2025')).toBe(false)
  })

  it('导出年度接入配置', () => {
    expect(WRAPPED_EDITION.year).toBe('2026')
    expect(WRAPPED_EDITION.baseUri).toBe(WRAPPED_BASE_URI)
    expect(WRAPPED_EDITION.isUri(`${WRAPPED_BASE_URI}u/1`)).toBe(true)
    expect(WRAPPED_EDITION.isUri('https://example.com/award/2025')).toBe(false)
  })
})
