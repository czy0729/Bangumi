/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 月下祈愿夜间事件配置
 */
export const EVENTS = ['look', 'birds', 'train', 'magic', 'window'] as const

export const DURATION = {
  look: 3600,
  birds: 4400,
  train: 6100,
  cat: 13500,
  magic: 6500,
  window: 4200
}

export const WIDE = { width: '100%', height: '100%', preserveAspectRatio: 'none' } as const

export const TICKS = Array.from({ length: 12 }, (_, i) => i * 30)

export const LACE = Array.from({ length: 18 }, (_, i) => {
  const x = i * 24
  return `M${x} 170v40m0 -6q0 -14 12 -24q12 10 12 24m-12 -34v10m-4 15l4 -6l4 6l-4 6Z`
}).join('')
