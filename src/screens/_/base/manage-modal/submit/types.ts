/*
 * @Author: czy0729
 * @Date: 2025-10-21 15:32:36
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 15:00:00
 */
import type { Private } from '@types'
import type { State } from '../types'

export type Props = Required<Pick<State, 'flipLabel' | 'flipKey'>> & {
  disabled: boolean
  privacy: Private
  onTogglePrivacy: () => void
  onSubmit: () => void
  onFlipEnd: (key: number) => void
}

export type FlipBtnProps = Omit<Props, 'privacy' | 'onTogglePrivacy'>
