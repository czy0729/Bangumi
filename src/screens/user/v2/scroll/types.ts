/*
 * @Author: czy0729
 * @Date: 2026-12-28 10:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 10:00:00
 *
 * 滚动布局与共享坐标
 */
import type { SharedValue } from 'react-native-reanimated'
import type { Ref } from '@types'
import type { getHeaderLayout } from './utils'

export type ScrollLayout = ReturnType<typeof getHeaderLayout> & {
  /** 实际列表视口高度 */
  viewport: number

  /** 当前分类 */
  active: SharedValue<number>

  /** 头部位移，负值为下拉 */
  headerY: SharedValue<number>

  /** 切页前同步目标分类 */
  preview: SharedValue<number[]>

  /** 头部手势与当前列表共享的滚动坐标 */
  drag: {
    /** 当前滚动位置 */
    position: SharedValue<number>

    /** 可滚动最大距离 */
    limit: SharedValue<number>

    /** 手势目标位置 */
    target: SharedValue<number>
  }

  /** 已卸载分类的浏览位置 */
  offsets: Ref<number[]>
}
