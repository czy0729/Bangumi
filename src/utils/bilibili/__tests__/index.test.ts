/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:37:42
 *
 * bilibili: 视频搜索页地址拼接
 */
jest.mock('@constants/cdn', () => ({
  HOST_AC: 'https://ac.test',
  HOST_AC_SEARCH: 'https://search.test'
}))

import { getVideoSearchUrl } from '../index'

const TAIL = '&order=totalrank&duration=1&tids_1=4'

describe('getVideoSearchUrl', () => {
  it('关键字按 URI 编码, 不加类型后缀', () => {
    expect(getVideoSearchUrl('a b&c')).toBe(`https://search.test/all?keyword=a%20b%26c${TAIL}`)
  })

  it('isADV 为 true 追加 OP 后缀', () => {
    expect(getVideoSearchUrl('番名', true)).toBe(
      `https://search.test/all?keyword=%E7%95%AA%E5%90%8D%20OP${TAIL}`
    )
  })

  it('isADV 为 false 追加 PV 后缀', () => {
    expect(getVideoSearchUrl('番名', false)).toBe(
      `https://search.test/all?keyword=%E7%95%AA%E5%90%8D%20PV${TAIL}`
    )
  })

  it('isADV 非布尔值不加后缀', () => {
    expect(getVideoSearchUrl('番名', '1' as any)).toBe(
      `https://search.test/all?keyword=%E7%95%AA%E5%90%8D${TAIL}`
    )
  })
})
