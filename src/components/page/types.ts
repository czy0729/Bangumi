/*
 * @Author: czy0729
 * @Date: 2022-08-16 12:49:45
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-05-07 22:48:54
 */
import type { PropsWithChildren } from 'react'
import type { ScreenStatusBarIntent } from '@utils/status-bar'
import type { ColorValue, DeepPartial, WithViewStyles } from '@types'

export type Props = PropsWithChildren<
  WithViewStyles<{
    /** 是否加载中，通常传入 store._loaded */
    loaded?: boolean | string | number

    /** 加载指示器颜色 */
    loadingColor?: ColorValue

    /** 加载指示器背景颜色 */
    backgroundColor?: ColorValue

    /** 页面内的加载指示器 */
    loading?: boolean

    /** 页面内的加载指示器下方描述 */
    loadingText?: string

    /**
     * 状态栏文字语义
     * - auto: 跟随主题 (默认)
     * - light: 白色文字
     * - dark: 黑色文字
     */
    statusBar?: ScreenStatusBarIntent
  }>
>

export type Ctx = DeepPartial<{
  $: {
    state: {
      visibleBottom: number
    }
  }
}>
