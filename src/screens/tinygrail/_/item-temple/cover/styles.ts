/*
 * @Author: czy0729
 * @Date: 2024-03-05 04:21:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿封面样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => {
  const { width } = _.grid(3)
  const height = Math.floor(width * 1.28)

  return {
    wrap: { width, height },
    image: { position: 'absolute', top: 0, left: 0 }
  }
})
