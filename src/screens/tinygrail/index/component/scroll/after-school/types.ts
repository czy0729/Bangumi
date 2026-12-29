/*
 * @Author: czy0729
 * @Date: 2026-12-30 03:16:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-30 03:16:00
 *
 * 放课之后的分层动画参数
 */
import type { useClassroom } from './hooks'

export type DeskProps = Pick<ReturnType<typeof useClassroom>, 'motion'>
export type Motion = DeskProps['motion']
