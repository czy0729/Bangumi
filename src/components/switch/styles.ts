/*
 * @Author: czy0729
 * @Date: 2024-09-03 15:38:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 开关容器静态样式 (native)
 */
import { _ } from '@stores'

export const styles = _.create({
  container: {
    justifyContent: 'center',
    alignItems: 'flex-start',
    flexShrink: 0,
    padding: 2
  },
  thumb: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 2,
    elevation: 2
  },
  disabled: {
    opacity: 0.5
  }
})
