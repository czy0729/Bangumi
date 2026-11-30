/*
 * @Author: czy0729
 * @Date: 2026-11-30 08:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-30 08:30:00
 *
 * pangu-lite: 中文排版空格转换
 */
// 缓存写入的唯一可观测点: 命中缓存时不调用 ensureCacheLimit
jest.mock('@utils/cache', () => ({
  ensureCacheLimit: jest.fn()
}))

import { ensureCacheLimit } from '@utils/cache'
import { spacing } from '../index'

const ensureCacheLimitMock = ensureCacheLimit as jest.Mock

describe('spacing', () => {
  it('非字符串、空串、单字符、无中文原样返回', () => {
    expect(spacing(123 as any)).toBe(123)
    expect(spacing('')).toBe('')
    expect(spacing('a')).toBe('a')
    expect(spacing('hello world')).toBe('hello world')
  })

  it('行首英文接中文、中文行尾接英文', () => {
    expect(spacing('Bangumi动画')).toBe('Bangumi 动画')
    expect(spacing('动画Bangumi')).toBe('动画 Bangumi')
  })

  it('中文夹英文两侧加空格', () => {
    expect(spacing('看Bangumi动画')).toBe('看 Bangumi 动画')
    expect(spacing('第1话')).toBe('第 1 话')
  })

  it('中文间半角标点转全角', () => {
    expect(spacing('中文,英文')).toBe('中文，英文')
  })

  it('英文后半角标点接中文补空格不转全角', () => {
    expect(spacing('abc,中文')).toBe('abc, 中文')
  })

  it('全角标点后英文接中文只在英文后补空格', () => {
    expect(spacing('，abc中文')).toBe('，abc 中文')
    expect(spacing('中文abc，')).toBe('中文 abc，')
  })

  it('直角引号内容两侧补空格', () => {
    expect(spacing('中文"番号"中文')).toBe('中文 "番号" 中文')
    expect(spacing('中文"Bangumi"中文')).toBe('中文 "Bangumi" 中文')
  })

  it('括号内容两侧补空格', () => {
    expect(spacing('中文(说明)中文')).toBe('中文 (说明) 中文')
    expect(spacing('中文(abc)中文')).toBe('中文 (abc) 中文')
  })

  it('带协议 URL 整段保护不加空格', () => {
    expect(spacing('看https://bgm.tv/subject/1动画')).toBe(
      '看https://bgm.tv/subject/1动画'
    )
  })

  it('无协议路径两侧加空格', () => {
    expect(spacing('看bgm.tv/subject/1动画')).toBe('看 bgm.tv/subject/1 动画')
  })

  it('单侧斜杠不对称补空格', () => {
    expect(spacing('中文 /abc')).toBe('中文 / abc')
    expect(spacing('中文/ abc')).toBe('中文 / abc')
  })

  it('双斜杠占位还原不被拆开', () => {
    expect(spacing('中文//注释中文')).toBe('中文//注释中文')
  })

  it('重复调用幂等', () => {
    const text = '看Bangumi动画(2026)第1话,评价abc、中文'
    expect(spacing(spacing(text))).toBe(spacing(text))
  })

  it('同输入命中缓存不再写入, 超长文本跳过缓存', () => {
    ensureCacheLimitMock.mockClear()

    expect(spacing('标题Bangumi缓存')).toBe('标题 Bangumi 缓存')
    expect(ensureCacheLimitMock).toHaveBeenCalledTimes(1)

    expect(spacing('标题Bangumi缓存')).toBe('标题 Bangumi 缓存')
    expect(ensureCacheLimitMock).toHaveBeenCalledTimes(1)

    const long = '标题Bangumi缓存'.repeat(8)
    expect(long.length).toBeGreaterThan(50)
    spacing(long)
    spacing(long)
    expect(ensureCacheLimitMock).toHaveBeenCalledTimes(1)
  })
})
