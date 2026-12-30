/*
 * @Author: czy0729
 * @Date: 2022-10-30 06:57:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-14 22:02:53
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  modal: {
    width: _.r(_.window.contentWidth),
    marginTop: _.web(-_.window.height * 0.22, 0),
    maxWidth: _.device(408, 560),
    paddingTop: _.device(_.md + 2, 28),
    paddingHorizontal: _.device(0, _.sm),
    backgroundColor: _.select(_.colorBg, _._colorDarkModeLevel1)
  },
  body: {
    maxHeight: Math.floor(_.window.height * 0.64),
    marginTop: _.web(0, _.md)
  },
  bodyContent: {
    paddingHorizontal: 6,
    paddingBottom: _.md
  }
}))
