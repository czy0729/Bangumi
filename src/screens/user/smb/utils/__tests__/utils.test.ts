/*
 * @Author: czy0729
 * @Date: 2026-12-06 13:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-06 13:00:00
 *
 * 文件类型识别、标签匹配与文件大小格式化的边界
 */
import { formatFileSize, getFileMediaType, matchTags } from '../utils'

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

describe('getFileMediaType', () => {
  it('按扩展名分类, 大小写不敏感', () => {
    expect(getFileMediaType('a.MP4')).toBe('video')
    expect(getFileMediaType('a.flac')).toBe('music')
    expect(getFileMediaType('a.JPG')).toBe('pic')
    expect(getFileMediaType('a.zip.001')).toBe('zip')
    expect(getFileMediaType('a.bgm.txt')).toBe('origin')
    expect(getFileMediaType('a.txt')).toBe('file')
    expect(getFileMediaType('README')).toBe('file')
  })

  it('空值按 String 处理, 归为普通文件', () => {
    expect(getFileMediaType(undefined)).toBe('file')
    expect(getFileMediaType(null)).toBe('file')
  })
})

describe('matchTags', () => {
  it('空文件名返回空数组', () => {
    expect(matchTags('')).toEqual([])
  })

  it('命中多个标签时按权重排序', () => {
    const tags = matchTags('xxx.1080p.x265.mkv')

    expect(tags).toContain('1080P')
    expect(tags).toContain('HEVC')
    expect(tags).toContain('MKV')
    expect(tags[0]).toBe('1080P')
  })

  it('同族标签按权重降序', () => {
    expect(matchTags('a.720p.1080p')).toEqual(['1080P', '720P'])
  })
})
