/*
 * @Author: czy0729
 * @Date: 2022-11-07 18:35:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 行情预览样式
 */
import { _ } from '@stores'
import { quoteStyles } from '../quote'

export const memoStyles = _.memoStyles(() => ({
  container: {
    paddingVertical: 17,
    paddingHorizontal: _.r(_.sm)
  },
  fluctuation: {
    minWidth: _.r(56),
    paddingHorizontal: _.xs,
    paddingBottom: 0.5,
    borderRadius: 2,
    overflow: 'hidden'
  },
  ...quoteStyles(),
  bottom: {
    marginTop: 4
  },
  floorShowDetail: {
    width: _.r(24)
  },
  bids: {
    height: 2,
    backgroundColor: _.colorBid,
    borderRadius: 2,
    overflow: 'hidden'
  },
  asks: {
    height: 2,
    backgroundColor: _.colorAsk,
    borderRadius: 2,
    overflow: 'hidden'
  },
  ico: {
    height: '100%',
    maxHeight: 68,
    paddingRight: _._wind,
    marginTop: 24
  },
  iconText: {
    position: 'absolute',
    zIndex: 1,
    left: 0,
    right: _.sm,
    opacity: _.select(0.88, 1)
  },
  icoBar: {
    width: _.r(96),
    height: 16,
    backgroundColor: _.select(_.colorTinygrailBg, _.colorTinygrailBorder),
    borderRadius: 8,
    overflow: 'hidden'
  },
  icoProcess: {
    height: 16,
    borderRadius: 8,
    overflow: 'hidden'
  }
}))
