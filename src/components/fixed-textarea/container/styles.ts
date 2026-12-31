/*
 * @Author: czy0729
 * @Date: 2023-08-01 19:19:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-20 05:33:08
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  container: {
    position: 'absolute',
    zIndex: 1001,
    right: 0,
    bottom: 0,
    left: 0,
    maxHeight: Math.floor(_.window.height * 0.8),
    paddingTop: 2,
    paddingBottom: _.ios(20, 0),
    backgroundColor: 'transparent',
    border: 0,
    borderRadius: 0
  },
  base: {
    marginBottom: _.ios(-1, 0),
    backgroundColor: _.select('rgba(255, 255, 255, 0.64)', 'rgba(255, 255, 255, 0.08)')
  },
  plain: {
    marginBottom: -1,
    backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel1),
    borderTopWidth: _.select(_.hairlineWidth, 0),
    borderTopColor: _.colorBorder
  }
}))
