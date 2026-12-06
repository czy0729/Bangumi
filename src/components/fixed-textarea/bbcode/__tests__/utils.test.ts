/*
 * @Author: czy0729
 * @Date: 2026-12-07 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 17:00:00
 *
 * BBCode 插入: 有无选区时的拼接结果与光标落点
 */
import { insertBBCode } from '../utils'

describe('insertBBCode', () => {
  it('无选区时插入空标签, 光标停在标签内', () => {
    expect(insertBBCode('abc', { start: 1, end: 1 }, '[b]$TEXT$[/b]')).toEqual({
      value: 'a[b][/b]bc',
      cursor: 4
    })
  })

  it('有选区时包裹选中文本, 光标落在文本之后', () => {
    expect(insertBBCode('hello', { start: 1, end: 3 }, '[b]$TEXT$[/b]')).toEqual({
      value: 'h[b]el[/b]lo',
      cursor: 6
    })
  })

  it('在文本末尾插入', () => {
    expect(insertBBCode('ab', { start: 2, end: 2 }, '[img]$TEXT$[/img]')).toEqual({
      value: 'ab[img][/img]',
      cursor: 7
    })
  })

  it('空文本插入', () => {
    expect(insertBBCode('', { start: 0, end: 0 }, '[quote]$TEXT$[/quote]')).toEqual({
      value: '[quote][/quote]',
      cursor: 7
    })
  })
})
