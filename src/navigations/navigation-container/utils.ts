/*
 * @Author: czy0729
 * @Date: 2024-02-13 16:50:16
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 12:00:00
 */
import { useRef } from 'react'
import { _ } from '@stores'
import { IOS } from '@constants'

import type { Theme } from '@react-navigation/native'
import type { Navigation } from '@types'

/**
 * 生成与当前主题一致的导航主题
 *
 * 不传 theme 时 react-navigation 会回落 DefaultTheme (浅色),
 * native-stack 的页面容器底色取的是 colors.background,
 * iOS 26 玻璃转场露出这层底色时黑暗模式下会闪白色边缘
 */
export function getTheme(): Theme {
  if (!IOS) return

  return {
    dark: _.isDark,
    colors: {
      primary: _.colorMain,
      background: _.colorPlain,
      card: _.colorPlain,
      text: _.colorTitle,
      border: _.colorBorder,
      notification: _.colorMain
    }
  }
}

export function useNavigationRef() {
  const navigationRef = useRef<Navigation>(null)

  /**
   * 这里不再动态切换 enableScreens
   * 运行中反复 enableScreens(true / false) 会让已挂载的 Screen 在原生容器与普通 View 之间来回切换,
   * 既无法释放已 push 页面的内存, 又容易导致视图状态与 JSI 不一致; screens 4.x 默认启用即可
   */
  return navigationRef
}
