/*
 * @Author: czy0729
 * @Date: 2026-11-30 08:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 20:17:02
 *
 * djb2 哈希: 黄金值钉板 + 字符集/确定性/区分度
 */
import hash from '../hash'

describe('hash', () => {
  it('空值返回空串', () => {
    expect(hash('')).toBe('')
  })

  it('黄金值钉板 (算法变更应显式更新)', () => {
    expect(hash('a')).toBe('GYr')
    expect(hash('bgm.tv')).toBe('zAfbj')
    expect(hash('https://bgm.tv/subject/1')).toBe('9fsSo')
    expect(hash('テスト')).toBe('M5KXM')
    expect(hash('Bangumi')).toBe('IPGJd')
  })

  it('同输入确定性一致', () => {
    expect(hash('bgm.tv')).toBe(hash('bgm.tv'))
  })

  it('输出字符都在 64 位表内', () => {
    expect(hash('https://bgm.tv/subject/1')).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('不同输入区分度', () => {
    const values = [
      'bgm.tv',
      'bgm.tu',
      'bgm.tw',
      'https://bgm.tv/subject/1',
      'https://bgm.tv/subject/2'
    ].map(hash)
    expect(new Set(values).size).toBe(values.length)
  })
})
