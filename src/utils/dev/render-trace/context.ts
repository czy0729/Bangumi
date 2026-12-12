/*
 * @Author: czy0729
 * @Date: 2026-12-08
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-08 20:04:28
 *
 * render 父链上下文
 */
import { createContext } from 'react'

/** 最近的父组件路径, 由 rtProvide 提供 */
export const RenderTraceContext = createContext('')

/** 子树静默标记, 由 rtMute 提供, 命中的子树不采集 */
export const RenderTraceMutedContext = createContext(false)
