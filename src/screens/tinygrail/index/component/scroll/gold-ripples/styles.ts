/*
 * @Author: czy0729
 * @Date: 2026-12-29 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 10:00:00
 *
 * 星落金沙样式
 */
import { _ } from '@stores'
import { COLOR_HERO_SAND, RADIUS } from '@tinygrail/ui'
import { BLEED } from './utils'

export const styles = _.create({
  plane: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 200 },
  dune: { position: 'absolute', left: -BLEED, right: -BLEED, top: 0, bottom: 0 },
  edge: { marginHorizontal: RADIUS.lg, height: 1 },
  grain: {
    position: 'absolute',
    left: '50%',
    top: -1,
    marginLeft: -1,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLOR_HERO_SAND[1]
  }
})
