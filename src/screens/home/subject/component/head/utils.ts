/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 条目标题排版计算
 */
import {
  cnjp,
  getAdaptiveFontSize,
  getTimestamp,
  getVisualLength,
  sliceByVisualLength
} from '@utils'
import { PAD } from '@constants'

import type { TitleMetricsOptions } from './types'

/** 标题排版参数 */
export function getTitleMetrics({
  cn,
  jp,
  release,
  titleLabel,
  subjectPrev,
  subjectAfter,
  subjectSeries,
  showRelation,
  isMusic
}: TitleMetricsOptions) {
  const top = cnjp(jp, cn)
  const bottom = cnjp(cn, jp)

  let showRelease = false
  const hasYear = release.includes('年')
  const hasMonth = release.includes('月')
  const hasDay = release.includes('日')

  if (hasYear && hasMonth && hasDay) {
    const dateStr = release.replace(/年|月|日/g, '/')
    showRelease = getTimestamp(dateStr.slice(0, -1)) > getTimestamp()
  } else if (hasYear && !hasDay) {
    // 只有年 / 年月：一定未上映
    showRelease = true
  }

  const hasRelation = !!(subjectPrev || subjectAfter || subjectSeries)
  const cnLen = getVisualLength(cn)
  let size =
    getAdaptiveFontSize(cnLen, [
      [45, 10],
      [33, 11],
      [17, 12],
      [0, 15]
    ]) + (PAD === 2 ? 4 : 2)
  if (showRelation && hasRelation) size = Math.max(11, size - 2)
  if (isMusic) size -= 1

  const tops: string[] = []
  const maxLen = 28
  if (top !== bottom) tops.push(sliceByVisualLength(top, maxLen, '...'))
  if (titleLabel) tops.push(titleLabel)
  const topsString = tops.join(' · ')

  const topsLen = getVisualLength(topsString)
  const topSize = getAdaptiveFontSize(topsLen, [
    [32, 10],
    [22, 11],
    [0, 12]
  ])

  return {
    top,
    bottom,
    topsString,
    size,
    topSize,
    showRelease,
    showSubtitle: !subjectSeries || (!!top && top !== bottom)
  }
}
