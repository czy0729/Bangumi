/*
 * @Author: czy0729
 * @Date: 2022-10-25 14:57:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-02 12:00:00
 */
import { _ } from '@stores'

export const styles = _.create({
  touch: {
    marginRight: 4
  },
  btn: {
    height: 34,
    paddingHorizontal: _.device(_.sm, _.md)
  },
  icon: {
    marginTop: 2
  },
  text: {
    marginBottom: -2,
    marginLeft: _.xs
  }
})
