/*
 * @Author: czy0729
 * @Date: 2024-07-28 04:31:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 *
 * 标签区样式 (单个标签按钮的样式在 item/styles.ts)
 */
import { computedLineHeight } from '@components/text/utils'
import { _ } from '@stores'
import { WEB } from '@constants'

/** 三行标签及底部渐隐，行高与标签按钮内边距和描边一致。 */
export function getTagsLayout() {
  const { title, wrap, bottom } = memoStyles()
  const paddingVertical = _.isSmallDevice || _.isMobileLanscape ? 6 : 12
  const tagPadding = _.xs - _.select(1, WEB ? 1 : 2)
  const borderWidth = WEB ? _.select(1, 0) : 1
  const row = Math.max(16, computedLineHeight(12)) + 2 * (tagPadding + borderWidth) + _.sm - 1
  return {
    paddingVertical,
    height: 2 * paddingVertical + title.height + wrap.marginTop + 3 * row + bottom.height
  }
}

export const memoStyles = _.memoStyles(() => ({
  touch: {
    padding: _.xs,
    borderRadius: _.radiusSm,
    overflow: 'hidden'
  },
  title: {
    height: 16,
    paddingLeft: _.xs
  },
  opacity: {
    opacity: 0.5
  },
  split: {
    width: 2,
    height: 6,
    marginHorizontal: 12,
    borderRadius: 4,
    backgroundColor: _.colorIcon
  },
  list: {
    width: '100%',
    height: '100%'
  },
  wrap: {
    flex: 1,
    marginTop: 12,
    marginRight: -_.sm,
    overflow: 'hidden'
  },
  fill: {
    flex: 1
  },
  opaque: {
    flex: 1,
    backgroundColor: 'black'
  },
  top: {
    height: _.isSmallDevice || _.isMobileLanscape ? 9 : 12
  },
  bottom: {
    height: _.isSmallDevice || _.isMobileLanscape ? 6 : 8
  }
}))
