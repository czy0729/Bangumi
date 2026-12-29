/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 15:00:00
 *
 * 晴日雪原样式
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'

export const styles = _.create({
  sky: { position: 'absolute', left: -28, right: -28, top: 0, bottom: '28%' },
  plane: { position: 'absolute', left: 0, right: 0, top: 0, bottom: -SPACE.wide - SPACE.row },
  crystals: { position: 'absolute', width: 80, height: 36, marginLeft: -40, marginTop: -18 }
})
