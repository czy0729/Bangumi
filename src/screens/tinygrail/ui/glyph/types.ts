/*
 * @Author: czy0729
 * @Date: 2026-12-27
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27
 */
import type { OUTLINES } from './ds'

export type GlyphName = keyof typeof OUTLINES

export type Props = {
  name: GlyphName
  size?: number
  color?: string
  strokeWidth?: number
}
