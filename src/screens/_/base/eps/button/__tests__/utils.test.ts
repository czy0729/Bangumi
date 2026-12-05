/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 16:42:36
 *
 * 验证章节按钮颜色: 用户进度优先, 无进度时回落放送状态
 */
jest.mock('@utils', () => ({
  date: jest.requireActual('@utils/thirdParty/date').date,
  desc: jest.fn(() => 0),
  HTMLDecode: (str: string) => str
}))

jest.mock('@stores', () => ({
  systemStore: { setting: {} }
}))

import { getType } from '../utils'

import type { Ep } from '@stores/subject/types'

const AIR = 'Air' as Ep['status']
const TODAY = 'Today' as Ep['status']

describe('getType', () => {
  it('用户进度优先于放送状态', () => {
    expect(getType('想看', AIR)).toBe('main')
    expect(getType('看过', TODAY)).toBe('primary')
    expect(getType('抛弃', AIR)).toBe('dropped')
  })

  it('无进度时按放送状态着色', () => {
    expect(getType(undefined, AIR)).toBe('ghostPlain')
    expect(getType(undefined, TODAY)).toBe('ghostSuccess')
  })

  it('两者都缺失时回落禁用态', () => {
    expect(getType(undefined, undefined)).toBe('disabled')
  })
})
