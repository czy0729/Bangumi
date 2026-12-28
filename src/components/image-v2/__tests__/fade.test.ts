/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 同一地址渐显去重
 */
import { DOGE_CDN_IMG_DEFAULT } from '@constants'
import { markShown, shouldFade } from '../engine/fade'

describe('fade', () => {
  it('同一地址首次加载后不再播放渐显', () => {
    const uri = 'https://example.org/duplicate.jpg'
    expect(shouldFade(DOGE_CDN_IMG_DEFAULT)).toBe(false)
    expect(shouldFade(uri)).toBe(true)
    markShown(uri)
    expect(shouldFade(uri)).toBe(false)
    expect(shouldFade('https://example.org/other.jpg')).toBe(true)
  })
})
