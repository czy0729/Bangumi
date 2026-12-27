/*
 * @Author: czy0729
 * @Date: 2024-03-29 03:53:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 19:00:00
 *
 * 工具栏布局
 */
import { _ } from '@stores'

export const styles = _.create({
  toolBar: {
    paddingBottom: 20
  },
  singleDay: {
    paddingTop: _.sm,
    paddingBottom: _.md
  },
  filters: {
    flex: 1,
    rowGap: _.sm
  },
  item: {
    minWidth: 64
  },
  action: {
    width: 48,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center'
  }
})
