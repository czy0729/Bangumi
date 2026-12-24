/*
 * @Author: czy0729
 * @Date: 2026-12-24 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 行情预览纯计算
 */
import { toFixed } from '@utils'
import { FLUCTUATION_LONG_LENGTH, FLOOR_TOTAL_RATIO } from './ds'

import type { DepthRatio } from './types'

/** 计算买卖盘口深度条占比 */
export function depthRatio(bids: number, asks: number): DepthRatio {
  if (!bids && !asks) return { showFloor: false, bidsPercent: 0, asksPercent: 0 }
  if (bids && !asks) return { showFloor: true, bidsPercent: 100, asksPercent: 0 }
  if (!bids && asks) return { showFloor: true, bidsPercent: 0, asksPercent: 100 }

  const total = (bids + asks) * FLOOR_TOTAL_RATIO
  return {
    showFloor: true,
    bidsPercent: Math.min((bids / total) * 100, 100),
    asksPercent: Math.min((asks / total) * 100, 100)
  }
}

/**
 * 计算涨跌幅标签文案与价差金额
 *
 * @param current 当前价
 * @param fluctuation 涨跌幅百分比
 * @param show 是否展开详情
 */
export function fluctuationText(current: number, fluctuation: number, show: boolean) {
  let percentText = '-%'
  let amountText = '0.00'
  if (show) {
    if (fluctuation > 0) {
      amountText = `+${toFixed(current - current / (1 + fluctuation / 100), 2)}`
    } else if (fluctuation < 0) {
      amountText = `-${toFixed(current / (1 + fluctuation / 100), 2)}`
    }
  } else if (fluctuation > 0) {
    percentText = `+${toFixed(fluctuation, 2)}%`
  } else if (fluctuation < 0) {
    percentText = `${toFixed(fluctuation, 2)}%`
  }

  const text = show ? amountText : percentText
  return {
    text,
    size: text.length > FLUCTUATION_LONG_LENGTH ? 10 : 11,
    hidden: show ? amountText === '0.00' : percentText === '-%'
  }
}
