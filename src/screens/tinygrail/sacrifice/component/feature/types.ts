/*
 * @Author: czy0729
 * @Date: 2026-12-22 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 资产重组功能入口类型
 */
import type { ComponentType } from 'react'
import type { Ctx, Section } from '../../types'

/** 经营板块名称 */
export type ToolTitle = Exclude<Section, '总览'>

export type Tool = {
  /** 板块名称 */
  title: ToolTitle

  /** 板块内容 */
  Panel: ComponentType

  /** 是否展开 */
  expanded: ($: Ctx['$']) => boolean

  /** 切换展开 */
  toggle: ($: Ctx['$']) => void
}
