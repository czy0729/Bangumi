/*
 * @Author: czy0729
 * @Date: 2026-08-11 10:00:00
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-11 10:00:00
 */
import type { PropsWithChildren } from 'react'
import type { WithViewStyles } from '@types'
import type { FadeMotion } from '../../modal-view/types'

export type Props = PropsWithChildren<
  WithViewStyles<{
    motion?: FadeMotion
  }>
>
