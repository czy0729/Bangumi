/*
 * @Author: czy0729
 * @Date: 2026-12-29 23:59:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:59:00
 *
 * 首页场景画廊与设置行
 */
import { _ } from '@stores'
import { COLOR_LINE, COLOR_SECONDARY, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const LABEL_SIZE = 12

export const memoStyles = _.memoStyles(() => {
  const color = _.colorTinygrailPlain
  const line = _.select(...COLOR_LINE)
  const muted = _.select(...COLOR_SECONDARY)
  return {
    content: {
      paddingHorizontal: SPACE.page,
      paddingTop: SPACE.row,
      paddingBottom: _.bottom
    },
    close: { backgroundColor: COLOR_WASH[1], color },
    groups: { alignSelf: 'center', width: '100%', maxWidth: 600 },
    title: { color, marginBottom: SPACE.block },
    text: { color },
    picture: {
      aspectRatio: 2,
      width: '100%',
      borderRadius: RADIUS.md,
      overflow: 'hidden',
      backgroundColor: _.select(...COLOR_WASH)
    },
    outline: {
      ..._.absoluteFill,
      borderWidth: 1,
      borderRadius: RADIUS.md,
      borderColor: line
    },
    active: { borderColor: _.colorSuccess },
    caption: { color: muted, marginTop: SPACE.inline },
    row: { minHeight: CONTROL.touch, paddingVertical: SPACE.block, gap: SPACE.row },
    detail: { color: muted, marginTop: SPACE.micro },
    controls: { marginLeft: 'auto', maxWidth: '100%' },
    preferences: { paddingVertical: SPACE.block, gap: SPACE.wide },
    option: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SPACE.block,
      gap: SPACE.row,
      borderWidth: 1,
      borderColor: line,
      borderRadius: RADIUS.md
    }
  }
})
