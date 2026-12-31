/*
 * @Author: czy0729
 * @Date: 2026-12-07 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 17:00:00
 *
 * BGM 表情: 中间帧、帧拆分与字体分组边界
 */
import {
  getBgmCatfishSerial,
  getBgmFontFamily,
  getBgmFrames,
  getBgmIndex,
  getBgmMiddleFrame
} from '../utils'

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
  it('统一使用单字体', () => {
    expect(getBgmFontFamily()).toBe('bgm')
  })
})

describe('getBgmCatfishSerial', () => {
  it('两位与三位编号映射到原始序号', () => {
    expect(getBgmCatfishSerial(601)).toBe(1)
    expect(getBgmCatfishSerial(699)).toBe(99)
    expect(getBgmCatfishSerial(6100)).toBe(100)
    expect(getBgmCatfishSerial(7118)).toBe(118)
    expect(getBgmCatfishSerial(800)).toBeUndefined()
  })
})

describe('getBgmIndex', () => {
  it('前缀与序号拼成编号', () => {
    expect(getBgmIndex('musume', '5')).toBe(605)
    expect(getBgmIndex('musume', '100')).toBe(6100)
    expect(getBgmIndex('blake', '118')).toBe(7118)
    expect(getBgmIndex('bgm', '38')).toBe(38)
  })
})
