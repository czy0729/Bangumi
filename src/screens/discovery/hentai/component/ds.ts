/*
 * @Author: czy0729
 * @Date: 2024-07-20 10:53:19
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 20:10:00
 *
 * 找 Hentai 页面私有组件共享常量
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

export const COMPONENT = rc(PARENT, 'Component')

export { getColumnNum } from '../../_/ds'
