/*
 * @Author: czy0729
 * @Date: 2022-05-01 14:39:50
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 12:00:00
 */
import { _ } from '@stores'

export const styles = _.create({
  container: {
    overflow: 'hidden'
  },
  layout: {
    flexShrink: 0
  },
  measure: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    maxHeight: '100%',
    justifyContent: 'flex-end'
  },
  linear: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    height: 64,
    maxHeight: '100%'
  },
  fill: {
    flex: 1
  },
  more: {
    borderRadius: _.radiusSm,
    overflow: 'hidden'
  },
  touch: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center'
  }
})
