/*
 * @Author: czy0729
 * @Date: 2026-12-18 01:38:48
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-18 01:38:48
 *
 * 主题状态与前后台切换同步到状态栏控制器
 */
import { useEffect } from 'react'
import { AppState } from 'react-native'
import { _ } from '@stores'
import { refreshStatusBarStyle, setStatusBarTheme } from '@utils/status-bar/controller'

/** 把主题状态推送给状态栏控制器, 回到前台后强制重设一次样式 */
export default function useStatusBarSync() {
  // 把主题状态推送给状态栏控制器, 状态栏样式统一由控制器计算
  const isDark = _.isDark
  useEffect(() => {
    setStatusBarTheme(isDark)
  }, [isDark])

  // 从后台 / 原生弹窗返回后强制重设一次, 防止原生侧重置过状态栏样式
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refreshStatusBarStyle()
    })

    return () => {
      subscription?.remove?.()
    }
  }, [])
}
