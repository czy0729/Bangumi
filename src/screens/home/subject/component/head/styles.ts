/*
 * @Author: czy0729
 * @Date: 2022-07-16 11:35:07
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import { _ } from '@stores'

export const memoStyles = _.memoStyles(() => ({
  topLine: {
    height: _.r(32),
    backgroundColor: _.colorPlain,
    borderTopLeftRadius: _.radiusLg,
    borderTopRightRadius: _.radiusLg
  },
  content: {
    paddingRight: _.wind,
    paddingBottom: 20,
    marginTop: -_.r(20),
    marginBottom: -_.r(1),
    backgroundColor: _.colorPlain
  }
}))
