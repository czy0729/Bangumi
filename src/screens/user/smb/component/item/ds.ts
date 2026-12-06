/*
 * @Author: czy0729
 * @Date: 2022-10-30 15:18:54
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-07 06:38:19
 */
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

import type { memoStyles } from './styles'
import type { Navigation, SubjectId } from '@types'
import type { SMBListItem, StoreType as $ } from '../../types'

export const COMPONENT = rc(PARENT, 'Item')

type Subject = ReturnType<$['subjectV2']>

export const DEFAULT_PROPS = {
  navigation: {} as Navigation,
  styles: {} as ReturnType<typeof memoStyles>,
  subjectId: 0 as SubjectId,
  loaded: false as Subject['_loaded'],
  jp: '' as Subject['jp'],
  cn: '' as Subject['cn'],
  image: '' as Subject['image'],
  type: '' as Subject['type'],
  folder: {} as SMBListItem,
  merge: [] as SMBListItem[]
}

export const SORT_ORDER = {
  folder: 110,
  video: 100,
  music: 90,
  pic: 80,
  zip: 70,
  origin: 11,
  file: 10
} as const
