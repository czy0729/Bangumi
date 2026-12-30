/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 *
 * 开关行布局边界
 */
import { shouldStack } from '../utils'

describe('shouldStack', () => {
  it('刚好放下八个标题字时保持横排，容器缩进或开关变宽时分行', () => {
    expect(shouldStack(288, 64, 17, 1, true, true)).toBe(false)
    expect(shouldStack(258, 64, 17, 1, true, true)).toBe(true)
    expect(shouldStack(288, 65, 17, 1, true, true)).toBe(false)
    expect(shouldStack(266, 65, 17, 1, true, true)).toBe(true)
  })

  it('无图标或无帮助时不预留空列', () => {
    expect(shouldStack(256, 64, 17, 1, false, true)).toBe(false)
    expect(shouldStack(244, 64, 17, 1, true, false)).toBe(false)
    expect(shouldStack(212, 64, 17, 1, false, false)).toBe(false)
  })

  it('站内字号与系统缩放参与计算，辅助大字号在宽屏也分行', () => {
    expect(shouldStack(288, 64, 18, 1, true, true)).toBe(false)
    expect(shouldStack(272, 64, 18, 1, true, true)).toBe(true)
    expect(shouldStack(288, 64, 17, 1.2, true, true)).toBe(true)
    expect(shouldStack(768, 64, 17, 2, false, false)).toBe(true)
  })

  it('普通字号等待容器和实际尾部宽度测量完成再分行', () => {
    expect(shouldStack(0, 64, 17, 1, true, true)).toBe(false)
    expect(shouldStack(200, 0, 17, 1, true, true)).toBe(false)
  })
})
