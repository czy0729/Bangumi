/*
 * @Author: czy0729
 * @Date: 2026-12-31 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 10:00:00
 *
 * 原生头部折叠边界
 */
import { getCollapseProgress } from '../../utils'

describe('getCollapseProgress', () => {
  it('实测高度包含分类栏，折叠距离只减一次吸顶高度', () => {
    expect(getCollapseProgress(125, 372, 122)).toBe(0.5)
    expect(getCollapseProgress(249.9, 372, 122)).toBe(1)
    expect(getCollapseProgress(300, 372, 122)).toBe(1)
  })

  it('区分尚未测量和无需折叠的头部', () => {
    expect(getCollapseProgress(0, 0, 122)).toBe(0)
    expect(getCollapseProgress(0, 100, 122)).toBe(1)
    expect(getCollapseProgress(-10, 372, 122)).toBe(0)
  })
})
