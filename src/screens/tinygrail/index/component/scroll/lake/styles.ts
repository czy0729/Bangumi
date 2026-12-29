/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 晨光湖面样式
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const styles = _.create({
  plane: { position: 'absolute', left: 0, right: 0, top: 0, bottom: -SPACE.wide - SPACE.row },
  glints: { position: 'absolute', width: 112, height: 32, marginLeft: -56, marginTop: -16 }
})
