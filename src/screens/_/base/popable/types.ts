/*
 * @Author: czy0729
 * @Date: 2026-03-17 18:43:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-03-17 18:49:44
 */
import type { SubjectId } from '@types'

export type Props = {
  subjectId: SubjectId
  visible: boolean
  portalKey: number
  x: number
  y: number
}

export type CardProps = Pick<Props, 'subjectId' | 'visible'>
