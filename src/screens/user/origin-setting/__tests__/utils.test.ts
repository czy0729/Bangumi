/*
 * @Author: czy0729
 * @Date: 2026-12-07 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 15:00:00
 *
 * 自定义播放源头: 占位符替换与条目定位 key
 */
jest.mock('@constants', () => ({
  HOST_AC_SEARCH: '',
  TEXT_NEWS_GC: '',
  SITE_AGEFANS: () => '',
  SITE_MANGABZ: () => '',
  SITE_WK8: () => '',
  SITE_WNACG: () => ''
}))

// 真实 open-cc 会经 @utils/app 拉入 protobuf / expo-file-system, node 环境无法加载
jest.mock('@utils/thirdParty/open-cc', () => ({
  s2t: (value: string) => value.replace(/设/g, '設')
}))

import { getItemKey, replaceOriginUrl } from '../utils'

describe('replaceOriginUrl', () => {
  it('空地址返回空串', () => {
    expect(replaceOriginUrl()).toBe('')
    expect(replaceOriginUrl('')).toBe('')
  })

  it('ID 正常替换, 未知占位符替换为空', () => {
    expect(replaceOriginUrl('https://x/[ID]', { ID: 1 })).toBe('https://x/1')
    expect(replaceOriginUrl('https://x/[FOO]')).toBe('https://x/')
  })

  it('CN 编码, CN_DECODE 保持原文', () => {
    expect(replaceOriginUrl('?q=[CN]', { CN: '爱' })).toBe('?q=%E7%88%B1')
    expect(replaceOriginUrl('?q=[CN_DECODE]', { CN: '爱' })).toBe('?q=爱')
  })

  it('CN_S2T 先转繁体再编码', () => {
    expect(replaceOriginUrl('?q=[CN_S2T]', { CN: '设定' })).toBe('?q=%E8%A8%AD%E5%AE%9A')
  })

  it('TIME 使用 getTimestamp', () => {
    expect(replaceOriginUrl('[TIME]')).toBe('1000000')
  })
})

describe('getItemKey', () => {
  it('优先 id, 没有 id 时用 uuid', () => {
    expect(getItemKey('anime', 'a|b', 'u')).toBe('anime|a|b')
    expect(getItemKey('anime', undefined, 'u')).toBe('anime|u')
  })
})
