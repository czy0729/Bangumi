/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { Text as RNText, StyleSheet } from 'react-native'
import { render } from '@testing-library/react-native'
import { _ } from '@stores'
import { LineHeightIncreaseContext } from '../../text/context'
import { getTextStyle as legacyStyle } from '../../text/legacy'
import Text, { getTextStyle } from '../index'
import { formatContent } from '../utils'

jest.mock('react-native', () => ({ ...jest.requireActual('react-native'), Text: 'Text' }))
jest.mock('mobx-react', () => ({ observer: component => component }))
jest.mock('@constants', () => ({ WEB: false, IOS: true }))
jest.mock('@stores', () => ({
  _: {
    memoStyles: factory => {
      let styles
      return () => (styles ??= factory())
    },
    select: light => light,
    web: (_web, native) => native,
    device: () => 0,
    padIncrease: 2,
    fontSizeAdjust: 0,
    lineHeightRatio: 1.32,
    letterSpacing: 0,
    fontSize14: { fontSize: 14 },
    fontSize16: { fontSize: 16 },
    fontStyle: { fontFamily: 'regular' },
    fontBoldStyle: { fontFamily: 'bold' },
    colorDesc: '#111'
  },
  systemStore: { setting: { s2t: false, spacing: true } }
}))
jest.mock('@utils/thirdParty/open-cc', () => ({
  s2t: (value: string) => value.replace('话', '話')
}))

describe('Text V2', () => {
  it('默认与数值行高沿用旧版，比例行高按调整后字号计算', () => {
    for (const lineHeight of [undefined, 18]) {
      expect(getTextStyle({ lineHeight })).toEqual(legacyStyle({ lineHeight }))
    }
    expect(getTextStyle({ lineHeight: 1.5 })).toContainEqual({ lineHeight: 21 })
    const theme = jest.requireMock('@stores')._
    try {
      theme.device = (_phone, pad) => pad
      theme.fontSizeAdjust = 2
      expect(getTextStyle({ lineHeight: 1.5, lineHeightIncrease: 3 })).toContainEqual({
        lineHeight: 30
      })
    } finally {
      theme.device = () => 0
      theme.fontSizeAdjust = 0
    }
  })

  it('复用稳定样式，保留菜单颜色、字体和强制覆盖顺序', () => {
    const style = { fontFamily: 'custom' }
    const overrideStyle = { fontFamily: 'override' }
    const props = { style, overrideStyle, bold: true }
    const styles = getTextStyle(props)
    expect(getTextStyle(props)).toBe(styles)
    expect(styles).toEqual(legacyStyle(props))
    expect(styles[1]).toEqual({ color: _.colorDesc })
    expect(StyleSheet.flatten(getTextStyle({ style, bold: true })).fontFamily).toBe('bold')
    expect(StyleSheet.flatten(styles).fontFamily).toBe('override')
    expect(getTextStyle({ style: overrideStyle })).not.toBe(getTextStyle({ overrideStyle }))
  })

  it('连续文字与数字一起排版，嵌套元素不跨界，未变化时复用原数组', () => {
    const link = <RNText>链接</RNText>
    const original = ['第', 12, '话', link, ['第', 3, '话']]
    const content = formatContent(original, true, true)
    expect(content).toEqual(['第 12 話', null, null, link, ['第 3 話', null, null]])
    expect(content[3]).toBe(link)
    expect(formatContent(original, false, false)).toBe(original)
    const unchanged = ['已读', link, ['ABC', 123]]
    expect(formatContent(unchanged, true, true)).toBe(unchanged)
  })

  it('继承额外行高，允许显式清零并覆盖原生断行和按压反馈', () => {
    const onPress = jest.fn()
    const { getByTestId } = render(
      <LineHeightIncreaseContext.Provider value={4}>
        <Text testID='body' lineHeight={1.5} onPress={onPress}>
          第{12}话
        </Text>
        <Text
          testID='label'
          lineHeightIncrease={0}
          textBreakStrategy='balanced'
          suppressHighlighting
          onPress={onPress}
          spacing={false}
        >
          第{12}话
        </Text>
      </LineHeightIncreaseContext.Provider>
    )
    const body = getByTestId('body')
    const label = getByTestId('label')
    expect(StyleSheet.flatten(body.props.style).lineHeight).toBe(25)
    expect(StyleSheet.flatten(label.props.style).lineHeight).toBe(18)
    expect(body.children.join('')).toBe('第 12 话')
    expect(label.children.join('')).toBe('第12话')
    expect(body.props.suppressHighlighting).toBe(false)
    expect(label.props.suppressHighlighting).toBe(true)
    expect(label.props.textBreakStrategy).toBe('balanced')
  })
})
