/*
 * @Author: czy0729
 * @Date: 2026-01-18 17:07:22
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-13 11:00:00
 */

import type { Props } from './types'

const configs = {
  WordCloud: { key: 'wordcloud', size: 19, altKey: 'wordcloud_0' }
} as const

type ImageConfig = (typeof configs)[keyof typeof configs]

export const IMAGE_CONFIG: Partial<Record<Props['id'], ImageConfig>> = configs
