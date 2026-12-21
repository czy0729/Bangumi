/*
 * @Author: czy0729
 * @Date: 2024-03-06 02:02:33
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-03-06 02:09:02
 */

export const BOARD_INITIAL_SIZE = 3

export const BOARD_PAGE_SIZE = 10

export const EVENT = {
  id: '资产重组.跳转',
  data: {
    from: '董事会'
  }
} as const

export const PARAMS = {
  from: 'tinygrail'
} as const
