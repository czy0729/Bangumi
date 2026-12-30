/*
 * @Author: czy0729
 * @Date: 2025-05-03 15:58:10
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-27 02:10:00
 */
import type { PropsWithChildren, ReactNode } from 'react'
import type { ModalViewProps } from '@components/modal-view'
import type { ModalTab } from '../types'

export type Props = PropsWithChildren<
  Pick<ModalViewProps, 'visible' | 'onAnimationEnd' | 'onClose'> & {
    /** 道具名称 */
    title?: string

    /** 当前分区 */
    tab: ModalTab

    /** 顶部 Tab 右上角操作 */
    tabAction?: ReactNode

    /** 底部固定操作区 */
    footer?: ReactNode

    /** 切换分区 */
    onTabChange: (tab: ModalTab) => void
  }
>
