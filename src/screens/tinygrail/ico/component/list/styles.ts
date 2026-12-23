/*
 * @Author: czy0729
 * @Date: 2026-12-23 16:30:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-23 23:45:00
 *
 * ICO 榜单列表与卡片网格样式
 */
import { _ } from '@stores'
import { pageBgColor, pageStyles, SPACE } from '@tinygrail/ui'
import { CARD_MIN_WIDTH } from './ds'

export const memoStyles = _.memoStyles(() => {
  const { scroll, section } = pageStyles()
  const columns = Math.max(1, Math.floor(_.window.width / CARD_MIN_WIDTH))
  return {
    cards: scroll,
    grid: {
      paddingHorizontal: SPACE.block / 2,
      paddingTop: SPACE.block,
      paddingBottom: _.bottom,
      backgroundColor: pageBgColor()
    },
    cell: {
      width: `${100 / columns}%` as const,
      paddingHorizontal: SPACE.block / 2,
      paddingBottom: SPACE.block
    },
    list: {
      width: '100%',
      maxWidth: section.maxWidth,
      alignSelf: 'center',
      paddingTop: SPACE.inline,
      paddingBottom: _.bottom,
      backgroundColor: _.colorTinygrailContainer
    }
  }
})
