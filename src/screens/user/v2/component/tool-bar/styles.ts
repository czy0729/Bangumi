/*
 * @Author: czy0729
 * @Date: 2022-08-04 20:54:28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-09 00:21:15
 */
import { _ } from '@stores'

export const styles = _.create({
  container: {
    paddingTop: 20,
    paddingBottom: 12
  },
  list: {
    paddingBottom: 0
  },
  filters: {
    flex: 1,
    rowGap: _.sm
  },
  action: {
    width: 48,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center'
  }
})
