/*
 * @Author: czy0729
 * @Date: 2022-08-26 00:33:01
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-06-03 18:41:23
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  container: {
    paddingHorizontal: _.wind,
    marginTop: _.lg
  },
  loading: {
    minHeight: 262
  },
  item: {
    paddingHorizontal: _.sm,
    paddingVertical: _.sm
  },
  odd: {
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel1)
  },
  translate: {
    marginTop: _.xs
  },
  tag: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    marginLeft: _.sm,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel1),
    borderColor: _.select(_.colorBg, _._colorDarkModeLevel1),
    borderRadius: _.radiusXs,
    overflow: 'hidden'
  }
}))
