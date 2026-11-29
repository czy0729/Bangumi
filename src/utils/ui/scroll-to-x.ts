/*
 * @Author: czy0729
 * @Date: 2026-11-29 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 00:00:00
 *
 * 横向滚动定位: 按选中项索引把 ScrollView 移到可视区域
 */
import type { ScrollViewInstance } from 'react-native'

type ScrollToXOptions<T> = {
  /** 单项宽度 */
  width?: number

  /** 触发滚动的最小索引 */
  minIndex?: number

  /** 从索引回退几项作为起点 */
  offset?: number

  /** 多组二维数据时取第一个命中的选中项 */
  multiple?: boolean

  /** 从项上取比较值的 getter, 默认取项本身 */
  getter?: (item: T) => unknown

  /** 外层延迟, 用于等待布局稳定 */
  initialDelay?: number
}

/**
 * 让横向 ScrollView 滚动到选中项附近
 * - 执行在 ref 回调里, 内层延迟等布局完成后再定位
 *
 * @param scrollView 横向滚动实例
 * @param data 一维选项或二维分组选项
 * @param value 当前选中值
 * @param options 宽度 / 触发索引 / 回退偏移 / 多维 / getter / 外层延迟
 */
export function scrollToX<T = unknown>(
  scrollView: ScrollViewInstance,
  data: readonly T[] | readonly (readonly T[])[],
  value: unknown,
  options: ScrollToXOptions<T> = {}
) {
  const {
    width = 50,
    minIndex = 4,
    offset = 2,
    multiple = false,
    getter,
    initialDelay = 0
  } = options

  setTimeout(() => {
    try {
      if (!scrollView || !value) return

      let index = -1
      if (multiple) {
        const groups = data as readonly (readonly T[])[]
        groups.some(items => {
          const idx = items.findIndex(
            item => String(getter ? getter(item) : item) === String(value)
          )
          if (idx !== -1) {
            index = idx
            return true
          }
          return false
        })
      } else {
        const list = data as readonly T[]
        index = list.findIndex(item => {
          const target = getter ? getter(item) : item
          return target != null && String(target) === String(value)
        })
      }

      if (index >= minIndex) {
        setTimeout(() => {
          try {
            scrollView.scrollTo(
              {
                x: (index - offset) * width,
                y: 0,
                animated: true
              },
              1
            )
          } catch {}
        }, 80)
      }
    } catch {}
  }, initialDelay)
}
