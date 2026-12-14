/*
 * @Author: czy0729
 * @Date: 2026-12-15 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-15 00:00:00
 */
import type { Props as ContentProps } from '../types'

export type Props = Required<Pick<ContentProps, 'onChange' | 'onLockHistory'>> & {
  /** 回复历史文本 */
  text: string

  /** 是否已锁定 */
  locked: boolean
}
