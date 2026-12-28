/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 头部与吸顶分类栏样式
 */
import { _ } from '@stores'
import { H_RADIUS_LINE, H_TABBAR } from '../../ds'

export const memoStyles = _.memoStyles(() => ({
  container: {
    position: 'absolute',
    zIndex: 2,
    top: 0,
    right: 0,
    left: 0
  },
  image: {
    ..._.absoluteFill,
    backgroundColor: _.colorPlain
  },
  clip: {
    ..._.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  sensorImage: {
    flexShrink: 0,
    marginTop: 0,
    marginLeft: 0
  },
  mask: {
    ..._.absoluteFill,
    backgroundColor: _.colorDark
  },
  profile: {
    ..._.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: H_RADIUS_LINE
  },
  title: {
    position: 'absolute',
    bottom: H_RADIUS_LINE + 10,
    right: _.r(72),
    left: _.r(72)
  },
  sensor: {
    position: 'absolute',
    right: 11,
    bottom: H_RADIUS_LINE + _.sm,
    opacity: 0.8
  },
  tabs: {
    zIndex: 1,
    height: H_TABBAR,
    marginTop: -H_RADIUS_LINE,
    borderTopLeftRadius: H_RADIUS_LINE,
    borderTopRightRadius: H_RADIUS_LINE,
    overflow: 'hidden'
  },
  left: {
    position: 'absolute',
    zIndex: 2,
    top: H_RADIUS_LINE,
    left: 0
  }
}))
