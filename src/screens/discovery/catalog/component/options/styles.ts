/*
 * @Author: czy0729
 * @Date: 2026-12-28 23:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 23:00:00
 *
 * 目录关键字筛选
 */
import { _ } from '@stores'

export const LABEL_SIZE = 13

export const memoStyles = _.memoStyles(() => ({
  chips: {
    marginHorizontal: _._wind,
    marginBottom: _.lg,
    gap: _.sm
  },
  chip: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: _.xs,
    paddingVertical: _.sm,
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel2),
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: _.radiusSm
  },
  selected: {
    backgroundColor: _.colorMainLight,
    borderColor: _.colorMain
  }
}))
