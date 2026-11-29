/*
 * @Author: czy0729
 * @Date: 2026-11-30 07:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 07:30:00
 *
 * 目录管理表单小工具: 楼层内容解码
 */
import { decodeContent } from '../order'

describe('decodeContent', () => {
  it('空值安全: undefined 与空字符串返回空字符串', () => {
    expect(decodeContent(undefined)).toBe('')
    expect(decodeContent('')).toBe('')
  })

  it('解码 HTML 实体', () => {
    expect(decodeContent('&amp;&lt;&gt;&nbsp;&#39;&quot;')).toBe('&<> \'\"')
  })

  it('去除 <br> 换行标记', () => {
    expect(decodeContent('第一行<br>第二行')).toBe('第一行第二行')
    expect(decodeContent('<br>开头')).toBe('开头')
  })

  it('实体解码与去 <br> 组合', () => {
    expect(decodeContent('A&amp;B<br>C&lt;D')).toBe('A&BC<D')
  })

  it('先解码后去 <br>: &lt;br&gt; 解码产生的 <br> 一并移除', () => {
    expect(decodeContent('A&lt;br&gt;B')).toBe('AB')
  })
})
