/*
 * @Author: czy0729
 * @Date: 2022-07-10 03:36:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 17:00:00
 */
import { _ } from '@stores'

export const styles = _.create({
  container: {
    height: _.device(44, 50),
    borderRadius: _.radiusSm,
    overflow: 'hidden',
    justifyContent: 'center'
  },
  face: {
    position: 'absolute',
    width: '100%'
  },
  leftFocus: {
    paddingLeft: _.sm
  },
  rightFocus: {
    paddingRight: _.sm
  }
})
