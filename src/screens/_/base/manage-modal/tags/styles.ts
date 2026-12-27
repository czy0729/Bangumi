/*
 * @Author: czy0729
 * @Date: 2024-07-28 04:31:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-13 06:30:00
 *
 * 标签区样式 (单个标签按钮的样式在 item/styles.ts)
 */
import { _ } from '@stores'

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
  }
}))
