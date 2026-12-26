/*
 * @Author: czy0729
 * @Date: 2022-11-08 20:23:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { _ } from '@stores'
import { SPACE, pageStyles } from '@tinygrail/ui'

export function contentStyle() {
  return {
    ...pageStyles().section,
    paddingTop: SPACE.row,
    paddingBottom: _.bottom
  }
}
