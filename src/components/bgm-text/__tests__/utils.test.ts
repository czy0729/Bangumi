/*
 * @Author: czy0729
 * @Date: 2026-12-07 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 17:00:00
 *
 * BGM 表情: 中间帧、帧拆分与字体分组边界
 */
import { getBgmFontFamily, getBgmFrames, getBgmMiddleFrame } from '../utils'

const F1 = '\ue000'
const F2 = '\ue001'
const F3 = '\ue002'

describe('getBgmMiddleFrame', () => {
  it('取中间帧', () => {
    expect(getBgmMiddleFrame(`${F1}${F2}${F3}`)).toBe(F2)
    expect(getBgmMiddleFrame(`${F1}${F2}`)).toBe(F1)
  })

  it('非动画格式原样返回', () => {
    expect(getBgmMiddleFrame('plain')).toBe('plain')
    expect(getBgmMiddleFrame('')).toBe('')
  })
})

describe('getBgmFrames', () => {
  it('按私有区字符拆帧', () => {
    expect(getBgmFrames(`${F1}${F2}`)).toEqual([F1, F2])
  })

  it('无帧时作为单帧返回', () => {
    expect(getBgmFrames('plain')).toEqual(['plain'])
    expect(getBgmFrames('')).toEqual([])
  })
})

describe('getBgmFontFamily', () => {
  it('按码位分组', () => {
    expect(getBgmFontFamily(0)).toBe('bgm')
    expect(getBgmFontFamily(644)).toBe('bgm')
    expect(getBgmFontFamily(645)).toBe('bgm2')
    expect(getBgmFontFamily(723)).toBe('bgm2')
    expect(getBgmFontFamily(724)).toBe('bgm3')
  })

  it('字符串入参会先转数字', () => {
    expect(getBgmFontFamily('724')).toBe('bgm3')
    expect(getBgmFontFamily('')).toBe('bgm')
  })
})
