/*
 * @Author: czy0729
 * @Date: 2023-12-12 22:11:25
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:10:00
 *
 * 面板把手与滚动区
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  handle: {
    height: _.ios(36, 44),
    paddingTop: _.ios(8, 10),
    alignItems: 'center'
  },
  indicator: {
    width: _.ios(36, 32),
    height: _.ios(5, 4),
    borderRadius: 3,
    backgroundColor: _.colorDisabled
  },
  scroll: {
    flexGrow: 1,
    flexShrink: 1,
    paddingVertical: _.web(_.md, 0),
    paddingHorizontal: _.wind - _._wind
  },
  natural: {
    flexGrow: 0
  },
  container: {
    paddingBottom: _.md
  },
  view: {
    ..._.web({}, { flex: 1 }),
    paddingTop: _.web(_.md, 0),
    paddingHorizontal: _.wind - _._wind
  }
}))
