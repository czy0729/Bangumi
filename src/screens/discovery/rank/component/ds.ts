/*
 * @Author: czy0729
 * @Date: 2024-02-28 04:29:11
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 20:10:00
 *
 * 区块常量: 私有组件共享标识与网格列数
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

export const COMPONENT = rc(PARENT, 'Component')

export { getColumnNum } from '../../_/ds'

/** 使用进场动画的最前项数 */
export const ENTERING_ANIMATIONS_NUM = 9
