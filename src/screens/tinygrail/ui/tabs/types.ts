/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 07:49:13
 *
 * 小圣杯选项卡参数
 */
import type { ReactNode, JSX } from 'react'
import type { ColorValue, ViewStyle, WithViewStyles } from '@types'
import type { OverrideNavigationState, SceneRendererProps } from '@components/tab-view'

/** 选项卡依赖的 Store 字段 */
export type TabsCtx = {
  /** 当前页面状态机实例 */
  $: {
    /** 当前选中 Tab 索引 */
    state: {
      /** 当前选中 Tab 索引 */
      page: number
    }

    /** Tab 切换回调 */
    onChange: (index: number) => void
  }
}

/** Tab 路由数据 */
export type Route = {
  /** 路由唯一标识 */
  key: string

  /** 路由标题 */
  title?: string
}

/** Tab 标签渲染参数 */
export type Label<T extends Route> = {
  /** 路由数据 */
  route: T

  /** 是否选中 */
  focused: boolean
}

/** TabBar 渲染参数 */
export type TabBarSceneProps<T extends Route> = SceneRendererProps & {
  navigationState: OverrideNavigationState<T>
}

/** 渲染 TabBar 参数 */
export type UseRenderTabBarOptions<T extends Route> = {
  /** Tab 宽度 */
  tabWidth: number

  /** TabBar 背景色 */
  backgroundColor?: ColorValue

  /** TabBar 底部边框颜色 */
  borderBottomColor?: ColorValue

  /** 选中指示器颜色 */
  underlineColor?: ColorValue

  /** 自定义渲染 Tab 标签 */
  renderLabel?: (item: Label<T>) => ReactNode

  /** Tab 文字颜色 */
  textColor?: ColorValue
}

/** Tab 标签子组件参数 */
export type LabelProps = {
  /** 路由数据 */
  route: Route

  /** 是否选中 */
  focused: boolean

  /** 文字颜色 */
  textColor?: ColorValue
}

/** 页签栏样式 */
export type TabBarVariant = 'underline' | 'section'

export type Props<T extends Route = Route> = WithViewStyles<{
  /** 路由列表 */
  routes: readonly T[]

  /** 指定 TabBar 显示的 Tab 数量, 默认为 routes.length */
  tabBarLength?: number

  /** 当前选中的 Tab 索引 */
  page?: number

  /** 是否延迟渲染未选中的 Tab 内容, 默认 true */
  lazy?: boolean

  /** 懒加载预加载距离 */
  lazyPreloadDistance?: number

  /** 是否允许左右滑动切换 */
  swipeEnabled?: boolean

  /** 页签栏样式, 默认下划线, section 复用 GrailSectionNav */
  variant?: TabBarVariant

  /** 分区导航布局模式, 仅 variant 为 section 时生效 */
  sectionMode?: 'scroll' | 'equal'

  /** 分区数量次级文字, 仅 variant 为 section 时生效 */
  counts?: Partial<Record<string, string | number>>

  /** 分区项容器样式, 仅 variant 为 section 时生效 */
  sectionTabStyle?: ViewStyle

  /** 分区标题字号, 仅 variant 为 section 时生效 */
  sectionLabelSize?: number

  /** Tab 文字颜色 */
  textColor?: ColorValue

  /** TabBar 背景色 */
  backgroundColor?: ColorValue

  /** TabBar 底部边框颜色 */
  borderBottomColor?: ColorValue

  /** 选中指示器颜色 */
  underlineColor?: ColorValue

  /** TabBar 下方、内容区域上方的自定义头部组件 */
  renderContentHeaderComponent?: ReactNode

  /** 渲染每个 Tab 对应的内容 */
  renderItem: (item: T, index?: number) => JSX.Element

  /** 自定义渲染 Tab 标签 */
  renderLabel?: (item: Label<T>) => ReactNode

  /** Tab 切换回调 */
  onChange?: (index: number) => void
}>
