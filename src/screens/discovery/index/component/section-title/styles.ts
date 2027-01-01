/*
 * @Author: czy0729
 * @Date: 2022-09-10 07:32:42
 * @Last Modified by:   czy0729
 * @Last Modified time: 2022-09-10 07:32:42
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  section: {
    marginTop: _.lg,
    marginHorizontal: _.windSm
  },
  touch: {
    minWidth: 48,
    minHeight: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
    borderRadius: _.radiusSm,
    overflow: 'hidden'
  }
}))
