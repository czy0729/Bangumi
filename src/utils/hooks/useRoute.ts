/*
 * @Author: czy0729
 * @Date: 2026-12-17 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-17 00:00:00
 */
import { useContext } from 'react'
import { NavigationRouteContext } from '@react-navigation/native'

/** 当前页面路由 (无路由上下文时返回 undefined, 不抛错) */
export default function useRoute() {
  const route = useContext(NavigationRouteContext) as
    | { key?: string; name?: string }
    | undefined

  return route
}
