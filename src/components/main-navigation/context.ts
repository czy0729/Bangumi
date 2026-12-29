/*
 * @Author: czy0729
 * @Date: 2026-12-29
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29
 */
import { createContext, useContext } from 'react'

export const MainNavigationContext = createContext(false)
export const MotionContext = createContext(false)
export const ToolbarContext = createContext(false)
export const CategoryContext = createContext(false)

export function useMainNavigation() {
  return useContext(MainNavigationContext)
}
