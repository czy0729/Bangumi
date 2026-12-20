/*
 * @Author: czy0729
 * @Date: 2024-03-11 19:19:31
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 20:00:00
 *
 * 精炼入口样式
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  button: {
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    minHeight: 48,
    marginTop: _.md,
    backgroundColor: _.colorWarning,
    borderRadius: 12
  },
  label: {
    color: '#272B30'
  }
}))
