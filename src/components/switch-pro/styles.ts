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
    padding: 2,
    overflow: 'hidden'
  },
  disabled: {
    opacity: 0.5
  }
})
