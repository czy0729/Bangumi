/*
 * @Author: czy0729
 * @Date: 2026-12-28 17:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 19:00:00
 *
 * 放送设置选项与缩略图样式
 */
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'

export const LABEL_SIZE = 13

const PREVIEW_HEIGHT = 36
const GAP = _.sm + _.xs

export function getLabelStyle() {
  const fontSize = LABEL_SIZE + _.fontSizeAdjust + _.device(0, _.padIncrease)
  const leading = Math.max(0, computedLineHeight(LABEL_SIZE) - fontSize)
  return { marginVertical: Math.max(0, GAP - leading / 2) }
}

export const memoStyles = _.memoStyles(() => ({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: GAP,
    borderWidth: 1,
    borderColor: _.colorBorder,
    borderRadius: _.radiusMd
  },
  selected: {
    backgroundColor: _.colorMainLight,
    borderColor: _.colorMain
  },
  check: {
    position: 'absolute',
    top: _.xs,
    right: _.xs
  },
  preview: {
    width: 72,
    height: PREVIEW_HEIGHT
  },
  accent: {
    backgroundColor: _.colorMain
  },
  muted: {
    backgroundColor: _.colorDesc
  },
  date: {
    width: 18,
    height: 4,
    marginBottom: 3,
    borderRadius: 2
  },
  tab: {
    width: 7,
    height: 7,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  slot: {
    height: 9,
    borderRadius: 3,
    backgroundColor: _.colorBorder
  },
  cover: {
    width: 12,
    height: 16,
    marginRight: 6,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  line: {
    height: 4,
    borderRadius: 2,
    backgroundColor: _.colorSub
  },
  subtitle: {
    width: '60%',
    height: 3,
    marginTop: 3,
    borderRadius: 2,
    backgroundColor: _.colorDisabled
  },
  poster: {
    width: 20,
    height: PREVIEW_HEIGHT - 7,
    borderRadius: 3,
    backgroundColor: _.colorDisabled
  },
  caption: {
    width: 11,
    height: 3,
    marginTop: 4,
    borderRadius: 2,
    backgroundColor: _.colorSub
  }
}))
