/*
 * @Author: czy0729
 * @Date: 2026-12-26 04:50:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 04:50:00
 */
import { rc } from '@utils/dev'
import { BANDS, COMPONENT as PARENT } from '../../ds'

export const COMPONENT = rc(PARENT, 'BandNav')

/** 6 档等宽分区的标题字号 (TOP 24 与 500 视觉留白一致) */
export const BAND_LABEL_SIZE = 13

export const BAND_LABELS = BANDS.reduce<Record<string, string>>((map, item) => {
  map[item.key] = item.title
  return map
}, {})
