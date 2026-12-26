/*
 * @Author: czy0729
 * @Date: 2026-12-26 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 00:35:00
 */
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'
import { TOOLBAR_HEIGHT } from '../ds'

export const styles = _.create({
  toolbar: {
    height: TOOLBAR_HEIGHT,
    paddingLeft: 0,
    marginBottom: SPACE.block
  }
})
