/*
 * @Author: czy0729
 * @Date: 2026-12-06 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * formatFileSize 的 KB 档位边界
 */
import { formatFileSize } from '../utils'

describe('formatFileSize', () => {
  it('空值与非法值返回空字符串', () => {
    expect(formatFileSize(0)).toBe('')
    expect(formatFileSize(NaN)).toBe('')
  })

  it('不足 1 KB 也显示 1 KB, 其余值保持向下取整', () => {
    expect(formatFileSize(1023)).toBe('1 KB')
    expect(formatFileSize(1)).toBe('1 KB')
    expect(formatFileSize(1536)).toBe('1 KB')
  })

  it('各档位换算', () => {
    expect(formatFileSize(1024)).toBe('1 KB')
    expect(formatFileSize(1024 * 1024)).toBe('1 MB')
    expect(formatFileSize(1024 * 1024 * 1024)).toBe('1.0 GB')
  })
})
