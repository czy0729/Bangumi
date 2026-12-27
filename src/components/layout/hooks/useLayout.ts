/*
 * @Author: czy0729
 * @Date: 2026-12-28 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 00:00:00
 */
import { useContext } from 'react'
import { LayoutContext } from '../context'

/** 读取最近一层 Layout 容器的可用尺寸 */
export default function useLayout() {
  return useContext(LayoutContext)
}
