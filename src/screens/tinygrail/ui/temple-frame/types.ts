/*
 * @Author: czy0729
 * @Date: 2025-08-21 15:19:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-24 00:00:00
 *
 * 圣殿外框参数
 */
import type { PropsWithChildren } from 'react'

export type FrameProps = PropsWithChildren<{
  /** 圣殿等级 (外框配色) */
  level?: number

  /** 精炼等级 (外框配色与铭牌) */
  refine?: number
}>
