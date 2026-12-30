/*
 * @Author: czy0729
 * @Date: 2026-07-25 18:49:01
 * @Last Modified by:   czy0729
 * @Last Modified time: 2026-07-25 18:49:01
 */
import type { Ep } from '@stores/subject/types'
import type { PassProps, Props as EpsProps } from '../types'

export type Props = Pick<EpsProps, 'progressive'> & {
  props: PassProps
  eps: readonly Ep[]
}
