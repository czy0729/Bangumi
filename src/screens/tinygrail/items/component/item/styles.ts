/*
 * @Author: czy0729
 * @Date: 2022-11-08 16:31:55
 * @Last Modified by: czy0729
 * @Last Modified time: 2027-01-01 02:53:00
 *
 * 道具卡片样式
 */
import { _ } from '@stores'
import { cardStyle, COLOR_SECONDARY, NARROW_WIDTH, SPACE } from '@tinygrail/ui'

export const memoStyles = _.memoStyles(() => {
  const narrow = _.window.width < NARROW_WIDTH
  return {
    card: {
      ...cardStyle(),
      marginBottom: SPACE.block,
      paddingHorizontal: narrow ? SPACE.block : SPACE.page
    },
    main: {
      paddingVertical: SPACE.block,
      gap: narrow ? SPACE.row : SPACE.block
    },
    image: {
      backgroundColor: 'transparent'
    },
    title: {
      columnGap: SPACE.row
    },
    amount: {
      marginLeft: 'auto',
      fontVariant: ['tabular-nums']
    },
    desc: {
      marginTop: SPACE.inline,
      color: _.select(...COLOR_SECONDARY)
    }
  }
})
