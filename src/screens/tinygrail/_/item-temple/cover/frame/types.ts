/*
 * @Author: czy0729
 * @Date: 2025-08-21 15:19:13
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-22 00:00:00
 *
 * 圣殿外框参数
 */
import type { PropsWithChildren } from 'react'
import type { Props } from '../../types'

export type FrameProps = PropsWithChildren<Pick<Props, 'level' | 'refine'>>
