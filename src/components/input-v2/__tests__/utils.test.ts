/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { getInputLayout } from '../utils'

const defaults = { fontSize: 14, lineHeightRatio: 1.32, customClear: false }

describe('getInputLayout', () => {
  it('单行搜索框保留外层尺寸和文字属性，不套用主题行高', () => {
    const style = Object.freeze({ height: 40, fontSize: 12, lineHeight: 15, color: 'red' })
    const { container, text } = getInputLayout({ ...defaults, style: [style, { borderWidth: 2 }] })
    expect(container).toMatchObject({ height: 40, paddingVertical: 0, borderWidth: 2 })
    expect(container).not.toHaveProperty('fontSize')
    expect(text).toMatchObject({
      fontSize: 12,
      color: 'red',
      includeFontPadding: false,
      textAlignVertical: 'center'
    })
    expect(text.lineHeight).toBeUndefined()
    expect(text.height).toBeUndefined()
  })

  it('厚边框留言框完整保留三行文字高度，边框与留白由外层另计', () => {
    const { container, text } = getInputLayout({
      ...defaults,
      multiline: true,
      numberOfLines: 3,
      style: { ...{ fontSize: 14, lineHeight: 18 }, borderWidth: 3 },
      inputStyle: { fontSize: 15 }
    })
    expect(container.height).toBeUndefined()
    expect(container).toMatchObject({ borderWidth: 3, paddingVertical: 8 })
    expect(text).toMatchObject({ height: 57, lineHeight: 19, textAlignVertical: 'top' })
  })

  it('放大字号后六行随之增高，明确指定总高度时原生输入框拉伸填满', () => {
    const options = { ...defaults, multiline: true, numberOfLines: 6, fontSize: 16 }
    expect(getInputLayout(options).text.height).toBe(126)
    const { container, text, clearTop } = getInputLayout({
      ...options,
      style: { height: 100, paddingTop: 6 },
      inputStyle: { lineHeight: 24 },
      customClear: true
    })
    expect(container).toMatchObject({ height: 100, paddingRight: 32 })
    expect(text.height).toBeUndefined()
    expect(clearTop + 16).toBe(6 + 12)
  })

  it('居中单行在清空按钮出现前后保留对称空间，兼容 inputStyle 中的尺寸', () => {
    const { container, text } = getInputLayout({
      ...defaults,
      customClear: true,
      inputStyle: { textAlign: 'center', height: 36, lineHeight: 18 }
    })
    expect(container).toMatchObject({ height: 36, paddingLeft: 32, paddingRight: 32 })
    expect(text.lineHeight).toBe(18)
  })
})
