/*
 * @Author: czy0729
 * @Date: 2022-01-21 16:35:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 07:28:59
 */
import { _ } from '@stores'
import { ITEM_WIDTH } from './ds'

export const styles = _.create({
  item: {
    width: ITEM_WIDTH,
    height: _.device(110, 128)
  }
})
