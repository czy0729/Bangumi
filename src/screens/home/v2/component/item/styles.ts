/*
 * @Author: czy0729
 * @Date: 2022-07-11 17:27:30
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-02 12:00:00
 */
import { _ } from '@stores'

export const styles = _.create({
  hd: {
    paddingRight: _._wind
  },
  content: {
    marginLeft: 12
  },
  /** 游戏工具条: 绝对定位于收藏时间行右侧; 纵向锚在外层 View 底部 (ContentContainer + 时间行高),
   * 横向右移由 tool-bar 的 marginRight 提供 */
  toolBarGame: {
    position: 'absolute',
    zIndex: 1,
    right: 0,
    bottom: 0
  }
})
