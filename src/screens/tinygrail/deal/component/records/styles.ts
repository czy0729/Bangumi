/*
 * @Author: czy0729
 * @Date: 2022-11-08 20:41:34
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 10:00:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { SPACE } from '@tinygrail/ui'
import { ROW_HEIGHT } from '../../styles'

export const styles = _.create({
  row: {
    ...flexStyle({ justify: 'between', wrap: 'wrap' }),
    minHeight: ROW_HEIGHT,
    columnGap: SPACE.inline,
    paddingVertical: SPACE.micro
  }
})
