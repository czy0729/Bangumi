/*
 * @Author: czy0729
 * @Date: 2026-12-26 23:20:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-26 23:20:00
 */
import { flexStyle } from '@components'
import { _ } from '@stores'
import { cardStyle, COLOR_WASH, CONTROL, RADIUS, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const inset = _.window.width < 360 ? SPACE.block : SPACE.page
  return {
    wrap: {
      flex: 1
    },
    content: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      padding: inset,
      paddingBottom: CONTROL.field,
      gap: SPACE.block
    },
    card: {
      ...cardStyle(),
      padding: SPACE.page,
      gap: SPACE.row
    },
    header: {
      ...flexStyle({ justify: 'between' }),
      gap: SPACE.row
    },
    title: {
      flexShrink: 1,
      color: _.colorTinygrailPlain
    },
    highlight: {
      padding: SPACE.block,
      backgroundColor: _.select(...COLOR_WASH),
      borderRadius: RADIUS.sm,
      gap: SPACE.inline
    },
    body: {
      gap: SPACE.inline
    },
    text: {
      color: _.colorTinygrailPlain
    }
  }
})
