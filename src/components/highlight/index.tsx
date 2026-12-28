/*
 * @Author: czy0729
 * @Date: 2022-07-30 17:33:23
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-10-29 00:00:00
 */
import { observer } from 'mobx-react'
import { _ } from '@stores'
import { t2s as t2sUtils } from '@utils'
import { Text } from '../text'

import type { Props as HighlightProps, Segment } from './types'
export type { HighlightProps }

/** 多关键词: 按命中区间切分文本片段 */
function splitByValues(text: string, values: string[]) {
  const upperText = text.toLocaleUpperCase()
  const ranges: [number, number][] = []

  values.forEach(value => {
    let index = upperText.indexOf(value)
    while (index !== -1) {
      ranges.push([index, index + value.length])
      index = upperText.indexOf(value, index + value.length)
    }
  })

  const segments: Segment[] = []
  let cursor = 0
  ranges
    .sort((a, b) => a[0] - b[0])
    .forEach(([start, end]) => {
      if (end <= cursor) return

      if (start > cursor) segments.push({ text: text.slice(cursor, start), hit: false })

      segments.push({ text: text.slice(Math.max(start, cursor), end), hit: true })
      cursor = end
    })
  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false })

  return segments
}

/** 关键词按字符拆分（忽略空白）, 用于含中文关键词整串未命中时的逐字匹配 */
function splitChars(value: string) {
  return Array.from(value).filter(char => !/\s/.test(char))
}

/** 文字高亮 */
export const Highlight = observer(
  ({
    style,
    value = '',
    type,
    size,
    lineHeight,
    bold,
    allowFontScaling,
    t2s = true,
    split = false,
    children,
    ...other
  }: HighlightProps) => {
    const props = {
      size,
      lineHeight,
      bold,
      allowFontScaling
    }
    const plain = (
      <Text style={style} type={type} {...props} {...other}>
        {children}
      </Text>
    )

    const values = (Array.isArray(value) ? value : [value]).filter(
      item => typeof item === 'string' && !!item.trim()
    )
    if (typeof children !== 'string' || !values.length) return plain

    const normalize = (item: string) => {
      const keyword = item.toLocaleUpperCase()
      return (t2s ? t2sUtils(keyword) : keyword).trim()
    }

    const renderSegments = (segments: Segment[]) => {
      if (!segments.length) return plain

      return (
        <Text style={style} {...props} {...other}>
          {segments.map((segment, index) => (
            <Text
              key={`${index}-${segment.hit}`}
              type={segment.hit ? _.select('main', 'warning') : type}
              {...props}
            >
              {segment.text}
            </Text>
          ))}
        </Text>
      )
    }

    // 多关键词: 逐个标出所有命中位置
    if (typeof value !== 'string') {
      return renderSegments(splitByValues(children, values.map(normalize)))
    }

    const _value = normalize(value)
    const index = children.toLocaleUpperCase().indexOf(_value)
    if (index === -1) {
      // 未开启逐字匹配或关键词不含中文时保持不高亮
      if (!split || !/[\u4e00-\u9fa5]/.test(_value)) return plain

      return renderSegments(splitByValues(children, splitChars(_value)))
    }

    const left = children.slice(0, index)
    const middle = children.slice(index, index + _value.length)
    const right = children.slice(index + _value.length)
    return (
      <Text style={style} {...props} {...other}>
        {!!left && (
          <Text type={type} {...props}>
            {left}
          </Text>
        )}
        {!!middle && (
          <Text type={_.select('main', 'warning')} {...props}>
            {middle}
          </Text>
        )}
        {!!right && (
          <Text type={type} {...props}>
            {right}
          </Text>
        )}
      </Text>
    )
  }
)

export default Highlight
