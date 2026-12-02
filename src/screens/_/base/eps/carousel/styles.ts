/*
 * @Author: czy0729
 * @Date: 2022-05-26 04:28:24
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-03 10:00:00
 */
import { _ } from '@stores'

/** 章节按钮 4 行的容器高度 */
export const CAROUSEL_HEIGHT = 232

/** 引导页高度, 比按钮页矮 48 */
export const MORE_HEIGHT = CAROUSEL_HEIGHT - 48

export const memoStyles = _.memoStyles(() => ({
  carousel: {
    height: CAROUSEL_HEIGHT
  },
  more: {
    height: MORE_HEIGHT
  },
  moreBtn: {
    minWidth: 96,
    alignItems: 'center',
    paddingHorizontal: _.lg,
    paddingVertical: _.sm,
    marginTop: _.md,
    borderRadius: _.radiusSm,
    borderWidth: _.select(1, 0),
    borderColor: _.colorPrimaryBorder,
    backgroundColor: _.select(_.colorPrimaryLight, _._colorDarkModeLevel1)
  },
  dot: {
    marginTop: -8,
    backgroundColor: _.colorPlain,
    borderWidth: 1,
    borderColor: _.colorDesc
  },
  dotActive: {
    backgroundColor: _.colorDesc
  }
}))
