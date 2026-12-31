/*
 * @Author: czy0729
 * @Date: 2026-12-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-04 05:36:25
 *
 * 验证楼层内容处理: BGM 表情 ID 分段转换与无法显示实体/客户端后缀的清洗
 */
import { parseEmojis, removeHtmlEntities } from '../utils'

describe('parseEmojis', () => {
  it('blake 前缀按 700 基准换算', () => {
    expect(parseEmojis('你好<img alt="(blake_20)">')).toEqual(['你好', { type: 'smile', id: 720 }])
  })

  it('musume 前缀按 600 基准换算', () => {
    expect(parseEmojis('<img alt="(musume_5)">')).toEqual([{ type: 'smile', id: 605 }])
  })

  it('三位序号按前缀拼成四位编号', () => {
    expect(parseEmojis('<img alt="(musume_100)">')).toEqual([{ type: 'smile', id: 6100 }])
    expect(parseEmojis('<img alt="(blake_118)">')).toEqual([{ type: 'smile', id: 7118 }])
  })

  it('bgm 前缀保持原 ID, 未知前缀按 0 基准', () => {
    expect(parseEmojis('<img alt="(bgm_10)">')).toEqual([{ type: 'smile', id: 10 }])
    expect(parseEmojis('<img alt="(foo_3)">')).toEqual([{ type: 'smile', id: 3 }])
  })

  it('前后文本与多处表情都保留顺序', () => {
    expect(parseEmojis('a<img alt="(blake_1)">b<img alt="(musume_2)">c')).toEqual([
      'a',
      { type: 'smile', id: 701 },
      'b',
      { type: 'smile', id: 602 },
      'c'
    ])
  })

  it('无表情时原样返回单段', () => {
    expect(parseEmojis('纯文本')).toEqual(['纯文本'])
    expect(parseEmojis('')).toEqual([])
  })

  it('跨调用各自独立', () => {
    // 实现内每次调用新建正则字面量; 仅当改为模块级正则且循环提前 break 时才会出现 lastIndex 残留
    expect(parseEmojis('纯文本')).toEqual(['纯文本'])
    expect(parseEmojis('<img alt="(blake_1)">x')).toEqual([{ type: 'smile', id: 701 }, 'x'])
  })
})

describe('removeHtmlEntities', () => {
  it('去掉 HTML 实体字符', () => {
    expect(removeHtmlEntities('a&#123;b&amp;c')).toBe('abc')
  })

  it('去掉客户端追加的获取后缀', () => {
    expect(removeHtmlEntities('正文[来自Bangumi for iOS] 获取')).toBe('正文')
    expect(removeHtmlEntities('正文[来自Bangumi for android] 获取')).toBe('正文')
  })

  it('正常文本保持不变', () => {
    expect(removeHtmlEntities('正常文本')).toBe('正常文本')
  })
})
