/*
 * @Author: czy0729
 * @Date: 2026-12-13 23:38:32
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-12-13 23:38:32
 */
import { getStarType } from '../utils'

describe('getStarType', () => {
  it('满星按 2 分一档', () => {
    expect(getStarType(2, 1)).toBe('md-star')
    expect(getStarType(10, 5)).toBe('md-star')
  })

  it('半星档位', () => {
    expect(getStarType(1, 1)).toBe('md-star-half')
    expect(getStarType(9, 5)).toBe('md-star-half')
  })

  it('未达档位是空星', () => {
    expect(getStarType(0, 1)).toBe('md-star-outline')
    expect(getStarType(1, 2)).toBe('md-star-outline')
  })
})
