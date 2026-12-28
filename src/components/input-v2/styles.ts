/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { _ } from '@stores'
import { CLEAR_SIZE } from '../input/ds'

export const memoStyles = _.memoStyles(() => ({
  frame: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: _.select(_.colorPlain, _._colorDarkModeLevel2),
    borderWidth: _.select(_.hairlineWidth, 0),
    borderColor: _.colorBorder,
    borderRadius: _.radiusXs,
    overflow: 'hidden'
  },
  text: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    padding: 0,
    fontFamily: _.fontBoldFamily,
    color: _.colorDesc,
    backgroundColor: 'transparent'
  },
  clear: {
    position: 'absolute',
    right: 0,
    width: CLEAR_SIZE,
    height: CLEAR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CLEAR_SIZE / 2
  },
  center: {
    top: '50%',
    marginTop: -CLEAR_SIZE / 2
  }
}))
