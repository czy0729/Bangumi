/*
 * @Author: czy0729
 * @Date: 2026-12-29 15:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-29 23:58:00
 *
 * 晨光湖面参数
 */
import type { Props as SoftDustProps } from '../soft-dust/types'
import type { REFLECTIONS } from './utils'

/** 晨光湖面参数 */
export type Props = Pick<SoftDustProps, 'clock'>

/** 水面反光 */
export type Reflection = (typeof REFLECTIONS)[number]
