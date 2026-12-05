/*
 * @Author: czy0729
 * @Date: 2026-12-05 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-05 16:42:37
 *
 * 验证章节评论数区间: 空列表兜底、单条退化、缺失/0 视为 1
 */
import { getComment } from '../utils'

import type { Ep } from '@stores/subject/types'

/** 构造章节 */
function ep(comment?: string | number): Ep {
  return { id: '1', comment } as unknown as Ep
}

describe('getComment', () => {
  it('空列表返回 0 区间', () => {
    expect(getComment([])).toEqual({ min: 0, max: 0 })
  })

  it('单条时 min 与 max 相等', () => {
    expect(getComment([ep(12)])).toEqual({ min: 12, max: 12 })
  })

  it('多条取最小值与最大值', () => {
    expect(getComment([ep(5), ep(20), ep(8)])).toEqual({ min: 5, max: 20 })
  })

  it('缺失与 0 都按 1 处理', () => {
    // 进度条比例依赖非零分母, 0 评论的集与缺失评论的集等价
    expect(getComment([ep(0), ep(undefined), ep('')])).toEqual({ min: 1, max: 1 })
  })

  it('0 与正数混合时下界仍为 1', () => {
    expect(getComment([ep(0), ep(9)])).toEqual({ min: 1, max: 9 })
  })
})
