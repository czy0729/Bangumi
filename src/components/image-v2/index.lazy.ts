/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * 图片懒加载入口
 */
import { lazy } from 'react'

export const Image = lazy(() => import('./active'))
export type { ImageProps } from './active'
