/*
 * @Author: czy0729
 * @Date: 2026-12-31
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01
 */
import {
  backspace,
  formatText,
  getEditorLayout,
  getKeyboardInset,
  getScrollStep,
  libraryKey,
  recordDraft
} from '../utils'

describe('fixed-textarea-v2', () => {
  it('包裹选区后光标移到标签外，空选区留在标签内', () => {
    expect(formatText('前正文后', { start: 1, end: 3 }, 'mask')).toEqual({
      value: '前[mask]正文[/mask]后',
      cursor: 16
    })
    expect(formatText('前后', { start: 1, end: 1 }, 'b')).toEqual({
      value: '前[b][/b]后',
      cursor: 4
    })
  })
  it('链接保留选中文字，手填地址时光标置于等号后', () => {
    const range = { start: 0, end: 2 }
    expect(formatText('标题', range, 'url', 'https://bgm.tv').value).toBe(
      '[url=https://bgm.tv]标题[/url]'
    )
    expect(formatText('标题', range, 'url').cursor).toBe(5)
  })
  it.each(['(bgm38)', '(musume_01)', '(blake_100)', '🎬'])('一次删除完整表情 %s', token => {
    const end = token.length + 1
    expect(backspace(`前${token}后`, { start: end, end })).toEqual({ value: '前后', cursor: 1 })
  })
  it('标签内连续退格逐个删除表情，保留标签和光标位置', () => {
    const text = '[b](bgm38)(musume_01)[/b]'
    const end = text.indexOf('[/b]')
    const first = backspace(text, { start: end, end })
    expect(first.value).toBe('[b](bgm38)[/b]')
    expect(backspace(first.value, { start: first.cursor, end: first.cursor })).toEqual({
      value: '[b][/b]',
      cursor: 3
    })
  })
  it('有选区时只删除选区，普通文字一次删除一个字', () => {
    const text = '甲(bgm38)乙丙'
    expect(backspace(text, { start: 8, end: 10 })).toEqual({ value: '甲(bgm38)', cursor: 8 })
    expect(backspace(text, { start: 9, end: 9 })).toEqual({ value: '甲(bgm38)丙', cursor: 8 })
  })
  it('私信、公开回复、吐槽与不同账号不共用草稿', () => {
    const keys = [
      libraryKey('1', false, false),
      libraryKey('1', false, true),
      libraryKey('1', true, false),
      libraryKey('2', false, false)
    ]
    expect(new Set(keys).size).toBe(4)
  })
  it('Android 键盘占位同时保留底部和状态栏安全区，iOS 不重复叠加', () => {
    expect(getKeyboardInset(0, 24, 32, false)).toBe(24)
    expect(getKeyboardInset(280, 24, 32, false)).toBe(336)
    expect(getKeyboardInset(336, 34, 47, true)).toBe(336)
  })
  it('输入时默认四行，滑动收起后按内容收缩至最多四行', () => {
    expect(getEditorLayout(760, 336, false, false).editorHeight).toBe(108)
    expect(getEditorLayout(760, 336, false, false, 64, 0, true).editorHeight).toBe(64)
    expect(getEditorLayout(760, 336, false, false, 500, 0, true).editorHeight).toBe(108)
    expect(getEditorLayout(760, 336, false, false, 500, 2, true).editorHeight).toBe(116)
    expect(getEditorLayout(760, 336, false, false, 0, 0, true).editorHeight).toBe(44)
  })
  it('工具栏、回复目标和输入上下边距均计入占位，手动扩大用满剩余空间', () => {
    expect(getEditorLayout(760, 336, true, false).editingHeight).toBe(604)
    expect(getEditorLayout(760, 336, false, true)).toEqual({
      editorHeight: 328,
      editingHeight: 760
    })
  })
  it.each([1, -1])('同向滚动累计 60 缩小、120 收键盘，方向 %i', direction => {
    const first = getScrollStep(59 * direction, direction)
    expect(first).toMatchObject({ compact: true, dismiss: false })
    expect(getScrollStep(first.distance, 59 * direction).dismiss).toBe(false)
    expect(getScrollStep(119 * direction, direction)).toMatchObject({
      compact: false,
      dismiss: true
    })
    expect(getScrollStep(120 * direction, direction).dismiss).toBe(false)
  })
  it('反向重新累计，单次跨过两个阈值时同时触发', () => {
    expect(getScrollStep(150, -15)).toEqual({ distance: -15, compact: false, dismiss: false })
    expect(getScrollStep(-150, 170)).toEqual({ distance: 170, compact: true, dismiss: true })
  })
  it('空间不足时正文至少保留一行', () => {
    expect(getEditorLayout(400, 270, true, false).editorHeight).toBe(44)
    expect(getEditorLayout(400, 270, true, false, 120, 0, true).editorHeight).toBe(44)
  })
  it('自动保存只替换当前草稿，重复和空白内容不新增记录', () => {
    const saved = ['另一个草稿', '正文']
    const next = recordDraft(saved, '正文续写', '正文')
    expect(next).toEqual(['正文续写', '另一个草稿'])
    expect(recordDraft(next, '正文续写', '')).toEqual(next)
    expect(recordDraft(next, '  ', '正文续写')).toBe(next)
  })
})
