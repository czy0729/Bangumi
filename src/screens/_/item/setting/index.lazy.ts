/*
 * @Author: czy0729
 * @Date: 2024-08-02 20:29:14
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 19:00:00
 */
import { lazy } from 'react'

export const ItemSetting = lazy(() => import('./index'))
export const SettingText = lazy(() => import('./text'))
export const ItemSettingSegmented = lazy(() => import('./segmented'))
export type { Props as ItemSettingProps } from './types'
