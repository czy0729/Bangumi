/*
 * @Author: czy0729
 * @Date: 2024-07-28 05:09:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-20 05:25:58
 */
import { _ } from '@stores'

export const styles = _.create({
  btn: {
    height: _.device(44, 50),
    borderRadius: _.radiusSm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  face: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  check: {
    marginRight: _.xs
  },
  privacy: {
    width: _.r(80),
    marginLeft: 12,
    borderRadius: _.radiusSm
  }
})
