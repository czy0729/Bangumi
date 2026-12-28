/*
 * @Author: czy0729
 * @Date: 2026-12-28
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28
 *
 * InView 懒加载入口
 */
import { lazy } from 'react'
import { computeInViewY } from '../in-view/utils'

export const InView = Object.assign(lazy(() => import('./active')), { y: computeInViewY })
export { computeInViewY }
export type { InViewProps } from './active'
