/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:58:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 首页场景背景层样式
 */
import { _ } from '@stores'
import { COLOR_HERO_GOLD } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const sand = _.select('#e3e8ee', '#080e16')
  return {
    backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    space: { backgroundColor: _.select('#f4f6f9', '#040914') },
    dusk: { backgroundColor: '#161e2b' },
    sand: { backgroundColor: sand },
    meteor: { position: 'absolute', top: -6, left: -64 },
    trail: { color: _.select(...COLOR_HERO_GOLD) }
  }
})
