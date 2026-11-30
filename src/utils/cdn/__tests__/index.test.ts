/*
 * @Author: czy0729
 * @Date: 2026-11-30 21:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:37:47
 *
 * MAGMA CDN: 封面 / MONO / PIC 地址替换
 */
// CDN 域名来自运行时解密, 测试固定为可读值
jest.mock('@utils/thirdParty/crypto', () => ({
  __esModule: true,
  default: { get: () => 'https://magma.test', set: () => '' },
  get: () => 'https://magma.test',
  set: () => ''
}))

import { CDN_OSS_MAGMA_MONO, CDN_OSS_MAGMA_PIC, CDN_OSS_MAGMA_POSTER } from '../index'

describe('CDN_OSS_MAGMA_POSTER', () => {
  it('封面地址转 MAGMA 并追加尺寸前缀', () => {
    expect(CDN_OSS_MAGMA_POSTER('https://lain.bgm.tv/pic/cover/l/abc.jpg')).toBe(
      'https://magma.test/pic/cover/l/abc.jpg/bgm_poster'
    )
    expect(CDN_OSS_MAGMA_POSTER('https://lain.bgm.tv/pic/cover/c/abc.jpg', 'bgm_poster_100')).toBe(
      'https://magma.test/pic/cover/l/abc.jpg/bgm_poster_100'
    )
  })

  it('prefix 为空串时不追加后缀', () => {
    expect(CDN_OSS_MAGMA_POSTER('https://lain.bgm.tv/pic/cover/l/abc.jpg', '')).toBe(
      'https://magma.test/pic/cover/l/abc.jpg'
    )
  })

  it('查询串不进入结果', () => {
    expect(CDN_OSS_MAGMA_POSTER('https://lain.bgm.tv/pic/cover/l/abc.jpg?x=1')).toBe(
      'https://magma.test/pic/cover/l/abc.jpg/bgm_poster'
    )
  })

  it('用户 / 相册 / 非大图 / 角色人物原样返回', () => {
    const srcs = [
      'https://lain.bgm.tv/pic/user/l/1.jpg',
      'https://lain.bgm.tv/pic/photo/c/1.jpg',
      'https://lain.bgm.tv/pic/cover/s/1.jpg',
      'https://lain.bgm.tv/pic/cover/l/x_crt_1.jpg',
      'https://lain.bgm.tv/pic/cover/l/x_prsn_1.jpg'
    ]
    srcs.forEach(src => expect(CDN_OSS_MAGMA_POSTER(src)).toBe(src))
  })

  it('非字符串与空串原样返回', () => {
    expect(CDN_OSS_MAGMA_POSTER('')).toBe('')
    expect(CDN_OSS_MAGMA_POSTER(null)).toBe(null)
    expect(CDN_OSS_MAGMA_POSTER(123)).toBe(123)
  })
})

describe('CDN_OSS_MAGMA_MONO', () => {
  it('/s/ 换成 /g/ 并转 MAGMA', () => {
    expect(CDN_OSS_MAGMA_MONO('https://lain.bgm.tv/pic/cover/s/1.jpg')).toBe(
      'https://magma.test/pic/cover/g/1.jpg'
    )
  })

  it('无 /pic/ 段落原样返回', () => {
    const src = 'https://lain.bgm.tv/subject/1'
    expect(CDN_OSS_MAGMA_MONO(src)).toBe(src)
  })

  it('非字符串与空串原样返回', () => {
    expect(CDN_OSS_MAGMA_MONO('')).toBe('')
    expect(CDN_OSS_MAGMA_MONO(undefined)).toBe(undefined)
  })
})

describe('CDN_OSS_MAGMA_PIC', () => {
  it('含 /pic/ 的地址转 MAGMA', () => {
    expect(CDN_OSS_MAGMA_PIC('https://lain.bgm.tv/pic/cover/l/1.jpg')).toBe(
      'https://magma.test/pic/cover/l/1.jpg'
    )
  })

  it('不含 /pic/ 原样返回', () => {
    const src = 'https://lain.bgm.tv/subject/1'
    expect(CDN_OSS_MAGMA_PIC(src)).toBe(src)
  })
})
