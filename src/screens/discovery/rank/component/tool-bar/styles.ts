/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 排行榜工具栏布局
 */
import { _ } from '@stores'

export const styles = _.create({
  filters: {
    flex: 1,
    rowGap: _.sm
  },
  item: {
    paddingHorizontal: _.sm
  },
  action: {
    width: 48,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center'
  }
})
