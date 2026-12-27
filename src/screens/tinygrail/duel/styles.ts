/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 16:20:00
 *
 * 圣殿对战页面样式
 */
import { _ } from '@stores'
import { pageBgColor } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => ({
  page: { backgroundColor: pageBgColor() },
  wait: {
    gap: 14
  },
  modal: {
    width: Math.min(_.window.width - 2 * _.wind, 420),
    backgroundColor: _.colorTinygrailContainer
  }
}))
