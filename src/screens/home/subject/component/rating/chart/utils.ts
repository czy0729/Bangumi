/*
 * @Author: czy0729
 * @Date: 2022-07-06 23:18:49
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 19:00:00
 *
 * 评分图表数值计算 (柱高 / 标准差 / 争议度)
 */
import type { ViewStyle as RNViewStyle } from 'react-native'
import type { Rating } from '@types'

const MIN_PERCENT = 0.032

/** 比例柱子高度 */
export function getHeight(total: string | number, current: number): RNViewStyle['height'] {
  if (!total || !current) return 0
  let percent = current / Number(total)
  if (percent > 0 && percent < MIN_PERCENT) percent = MIN_PERCENT

  const value = Math.round(Math.min(percent * 1.44 || MIN_PERCENT, 0.66) * 100 * 1000) / 1000
  return `${value}%`
}

/** 计算标准差 */
export function getDeviation(
  total: string | number,
  count: Rating['count'],
  score: string | number
) {
  if (total == 0) return 0

  const scores = Object.values(count).reverse()
  return calculateSD(scores, score, total)
}

/** 计算标准差 */
function calculateSD(scores: number[], score: string | number, n: string | number) {
  let sd = 0
  scores.forEach((item, index) => {
    if (item === 0) return
    sd += (10 - index - Number(score)) * (10 - index - Number(score)) * item
  })
  return Math.sqrt(sd / Number(n))
}

/** 计算争议度 */
export function getDispute(deviation: number) {
  if (deviation === 0) return '-'
  if (deviation < 1) return '异口同声'
  if (deviation < 1.15) return '基本一致'
  if (deviation < 1.3) return '略有分歧'
  if (deviation < 1.45) return '莫衷一是'
  if (deviation < 1.6) return '各执一词'
  if (deviation < 1.75) return '你死我活'
  return '厨黑大战'
}
