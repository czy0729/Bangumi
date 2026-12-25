/*
 * @Author: czy0729
 * @Date: 2026-12-25 06:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-25 06:00:00
 *
 * 角色外文本链接样式 (沿用资产重组总览下划线文字)
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { COLOR_HERO_SILVER } from '../theme'

export const memoStyles = _.memoStyles(() => ({
  link: { ...flexStyle(), flexShrink: 1, maxWidth: '100%' },
  text: { color: _.select(...COLOR_HERO_SILVER) }
}))
