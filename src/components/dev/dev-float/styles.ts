/*
 * @Author: czy0729
 * @Date: 2026-12-12
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12
 *
 * 开发者按钮与日志浮层样式
 */
import { _ } from '@stores'

export const styles = _.create({
  float: {
    position: 'absolute',
    zIndex: 1000
  },
  touch: {
    backgroundColor: '#1677ff',
    borderRadius: 20,
    overflow: 'hidden',
    opacity: 0.8
  },
  clear: {
    position: 'absolute',
    zIndex: 1000,
    left: _._wind,
    bottom: _.r(40)
  },
  clearTouch: {
    borderRadius: 20,
    overflow: 'hidden'
  },
  icon: {
    width: 40,
    height: 40
  },
  scroll: {
    position: 'absolute',
    zIndex: 1000,
    right: _.sm,
    left: _.sm,
    bottom: _.lg,
    height: 320,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderWidth: _.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: _.radiusSm
  },
  container: {
    padding: _.md
  }
})
