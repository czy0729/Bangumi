/*
 * @Author: czy0729
 * @Date: 2026-12-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 00:54:32
 *
 * 验证目录页日期转数值: 月份与日期补零后拼接, 结果可直接比较大小
 */
import { formatDateToNumber } from '../utils'

describe('formatDateToNumber', () => {
  it('月份与日期补零', () => {
    expect(formatDateToNumber('2024-5-6')).toBe(20240506)
  })

  it('残缺输入返回 NaN, 不抛异常', () => {
    expect(formatDateToNumber('')).toBeNaN()
    expect(formatDateToNumber('2024')).toBeNaN()
    expect(formatDateToNumber('2024-05')).toBeNaN()
  })

  it('不同日期可直接比较大小', () => {
    expect(formatDateToNumber('2024-10-01')).toBeGreaterThan(formatDateToNumber('2024-09-30'))
  })
})
