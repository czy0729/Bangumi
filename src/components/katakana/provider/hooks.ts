/*
 * @Author: czy0729
 * @Date: 2026-08-15 05:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-15 07:37:05
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LINE_HEIGHT_INCREASE } from '../ds'
import { getMeasuredMatches, shouldIncreaseLineHeight } from './utils'

import type { TextLayoutEvent } from 'react-native'
import type { Matches, TextLayoutLine } from './types'

/** 行坐标指纹, 用于判定布局是否真的变化 */
function signatureOf(lines: TextLayoutLine[]) {
  return lines
    .map(line => `${line.x},${line.y},${line.width},${line.height},${line.text}`)
    .join('|')
}

/**
 * 片假名测量控制器
 *
 * @param fullLineHeight 满行高态 (带 LINE_HEIGHT_INCREASE) 的行高, 用于行高收敛后的上移补偿
 */
export function useKatakanaController(
  size: number,
  baseSize: number,
  fullLineHeight: number,
  numberOfLines?: number
) {
  const [matches, setMatches] = useState<Matches[]>([])
  const [lines, setLines] = useState<TextLayoutLine[]>([])
  const linesRef = useRef('')
  const linesCacheRef = useRef<TextLayoutLine[]>([])
  const matchesRef = useRef<Matches[]>([])
  matchesRef.current = matches
  const [lineHeightIncrease, setLineHeightIncrease] = useState(0)

  const onKatakana = useCallback(({ jp, en }: { jp: string; en: string }) => {
    setMatches(prev => {
      if (prev.findIndex(item => item.jp === jp) !== -1) return prev
      return [...prev, { jp, en }]
    })
  }, [])

  const onTextLayout = useCallback(({ nativeEvent }: TextLayoutEvent) => {
    linesCacheRef.current = nativeEvent.lines

    if (!matchesRef.current.length) return

    const signature = signatureOf(nativeEvent.lines)
    if (signature === linesRef.current) return

    linesRef.current = signature
    setLines(nativeEvent.lines)
  }, [])

  // 匹配回填后直接用缓存的行坐标, 不能指望原生再发一次 onTextLayout
  useEffect(() => {
    if (!matches.length || lines.length) return
    if (!linesCacheRef.current.length) return

    linesRef.current = signatureOf(linesCacheRef.current)
    setLines(linesCacheRef.current)
  }, [matches.length, lines.length])

  const measured = useMemo(
    () => getMeasuredMatches(matches, lines, size, baseSize, fullLineHeight, numberOfLines),
    [matches, lines, size, baseSize, fullLineHeight, numberOfLines]
  )

  /** 测量完成后决定是否仍需要撑高行高 (仅首行有罗马音时收敛为 0) */
  useEffect(() => {
    if (!lines.length) return
    setLineHeightIncrease(shouldIncreaseLineHeight(measured) ? LINE_HEIGHT_INCREASE : 0)
  }, [measured, lines])

  return {
    measured,
    lineHeightIncrease,
    onKatakana,
    onTextLayout
  }
}

export default useKatakanaController
