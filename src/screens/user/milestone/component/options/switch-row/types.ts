/*
 * @Author: czy0729
 * @Date: 2026-08-29 04:55:33
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-08-29 04:55:33
 */
import type { SwitchProps } from '@components'
import type { WithViewStyles } from '@types'

export type Props = WithViewStyles<
  Required<Pick<SwitchProps, 'checked' | 'onChange' | 'testID'>> & {
    /** 标题 */
    hd: string

    /** 说明 */
    information?: string
  }
>
