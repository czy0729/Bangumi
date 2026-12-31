/*
 * @Author: czy0729
 * @Date: 2022-10-19 13:15:42
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 02:10:00
 *
 * 面板参数与手势状态
 */
import type { PropsWithChildren } from 'react'
import type { SharedValue } from 'react-native-reanimated'
import type { ReactNode } from '@types'
import type { ScrollViewProps } from '../scroll-view'

export type ActionSheetSize = 'auto' | 'medium' | 'large'

export type Props = PropsWithChildren<{
  /** 连接组件内部 ScrollView 的 scrollTo 方法 (scrollEnabled 为 false 时无滚动容器, 不生效) */
  forwardRef?: ScrollViewProps['forwardRef']

  /** 滚动内容区容器样式 (scrollEnabled 为 false 时作为内容容器样式使用) */
  contentContainerStyle?: ScrollViewProps['contentContainerStyle']

  /** 是否显示, 默认 false */
  show?: boolean

  /** 面板规格: auto 首次按内容确定, medium 窗口高度 60%, large 窗口高度 80% */
  size?: ActionSheetSize

  /** 标题, 传入 ReactNode 时按节点渲染 */
  title?: string | ReactNode

  /** 标题左侧自定义内容 */
  titleLeft?: ReactNode

  /**
   * 内容是否包裹 ScrollView 支持滚动, 默认 true
   * 为 false 时内容容器是普通 View, 此时 onScroll 与 forwardRef 不生效
   */
  scrollEnabled?: boolean

  /** 是否通过 Portal 挂载到全局, 默认 true */
  usePortal?: boolean

  /**
   * 面板底色, 默认 colorPlain (浅色) / colorDarkModeLevel1 (深色)
   *  - 内容使用卡片 (Block) 的面板传页面底色 colorBg, 否则浅色模式下卡片与面板同为纯白看不出分组
   * */
  backgroundColor?: string

  /** 收起按钮底色与文字色 */
  closeColors?: { backgroundColor: string; color: string }

  /** 标题点击回调 */
  onTitlePress?: () => void

  /** 关闭回调 */
  onClose?: () => void

  /** 滚动回调 */
  onScroll?: ScrollViewProps['onScroll']
}>

export type SheetMotion = {
  /** 下移比例，展开为 0 */
  position: SharedValue<number>
  /** 正数为可拖动的展示批次，负数为关闭中 */
  session: SharedValue<number>
  /** 实际面板高度 */
  height: number
  /** 确认手势关闭 */
  dismiss: (session: number, velocity: number) => void
}

export type ScrollProps = Pick<
  Props,
  'forwardRef' | 'contentContainerStyle' | 'scrollEnabled' | 'onScroll' | 'children'
> & {
  /** 面板手势 */
  motion: SheetMotion
  /** 本次展示的有效高度 */
  height: number
  /** 尚未锁定高度, 按内容自然布局 */
  natural?: boolean
}
