/*
 * @Author: czy0729
 * @Date: 2026-08-21 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-12 20:18:35
 *
 * 开发调试叠加层样式 (cell / header 共用)
 */
import { _ } from '@stores'

export const styles = _.create({
  dev: {
    position: 'absolute',
    zIndex: 9999,
    top: 0,
    right: 8,
    padding: 2,
    pointerEvents: 'none',
    opacity: 0.64
  },
  devHeader: {
    top: 36,
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  }
})
