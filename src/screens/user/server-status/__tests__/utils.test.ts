/*
 * @Author: czy0729
 * @Date: 2026-12-07 14:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 14:00:00
 *
 * 网络探针: 延迟中位数与档位判定
 */
jest.mock('@constants', () => ({
  API_CALENDAR: 'https://api.bgm.tv/calendar',
  API_HOST_TINYGRAIL: 'https://tinygrail.com',
  API_MK_STATUS_HOST: 'https://status.example.com',
  GITHUB_RELEASE_REPOS: 'czy0729/Bangumi',
  HOST: 'https://bgm.tv',
  HOST_AC: 'https://www.acfun.cn',
  HOST_AC_API: 'https://api.acfun.cn',
  HOST_AC_SEARCH: 'https://search.acfun.cn',
  HOST_IMAGE_UPLOAD_RYMK: 'https://img.example.com',
  HOST_NETABA: 'https://netaba.re',
  SITE_AGEFANS: () => 'https://www.agefans.cc',
  TEXT_NEWS_GC: '',
  URL_OAUTH: 'https://bgm.tv/oauth'
}))

jest.mock('../../origin-setting/utils', () => ({
  getOriginConfig: jest.fn(() => ({}))
}))

import { getMedianLatency, getStatus } from '../utils'
import { PING_TIMEOUT, STATUS_FAST, STATUS_OK } from '../ds'

describe('getMedianLatency', () => {
  it('忽略失败样本后取中位数', () => {
    expect(getMedianLatency([0, 100, 300])).toBe(200)
    expect(getMedianLatency([100, 200])).toBe(150)
    expect(getMedianLatency([300])).toBe(300)
  })

  it('全部失败按超时计', () => {
    expect(getMedianLatency([])).toBe(PING_TIMEOUT)
    expect(getMedianLatency([0, 0])).toBe(PING_TIMEOUT)
  })
})

describe('getStatus', () => {
  it('任意一次失败即 danger', () => {
    expect(getStatus([STATUS_FAST - 1, 0])).toBe('danger')
  })

  it('按中位数分档', () => {
    expect(getStatus([STATUS_FAST])).toBe('success')
    expect(getStatus([STATUS_FAST + 1])).toBe('warning')
    expect(getStatus([STATUS_OK])).toBe('warning')
    expect(getStatus([STATUS_OK + 1])).toBe('danger')
  })

  it('全部失败为 danger', () => {
    expect(getStatus([0, 0])).toBe('danger')
    expect(getStatus([])).toBe('danger')
  })
})
