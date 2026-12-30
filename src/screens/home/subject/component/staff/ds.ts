/*
 * @Author: czy0729
 * @Date: 2022-08-26 01:35:52
 * @Last Modified by: czy0729
 * @Last Modified time: 2024-09-02 15:58:01
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

import type { Navigation } from '@types'
import type { Ctx } from '../../types'

type $ = Ctx['$']

export const COMPONENT = rc(PARENT, 'Staff')

export const COMPONENT_MAIN = rc(COMPONENT)

export const DEFAULT_PROPS = {
  navigation: {} as Navigation,
  showStaff: true as boolean,
  subjectId: 0 as $['subjectId'],
  staff: [] as $['staff'],
  subjectName: ''
}
