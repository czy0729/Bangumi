/*
 * @Author: czy0729
 * @Date: 2026-12-20 01:40:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 03:44:00
 *
 * 圣殿对战页面样式
 */
import { _ } from '@stores'
import { NARROW_WIDTH, pageBgColor, SPACE } from '@tinygrail/ui'

export function laneWidth() {
  return _.window.width < NARROW_WIDTH ? 40 : 54
}

export function duelLayout(battle: boolean = false) {
  const { width, height } = _.window
  const center = laneWidth()
  const available = (width - SPACE.page * 2 - center) / 2
  const size = Math.floor(Math.min(available, battle ? 96 : 116, height * (battle ? 0.115 : 0.14)))
  const poster = { width: size, height: Math.round((size * 4) / 3) }
  return { poster, versus: { width: center, height: poster.height } }
}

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
