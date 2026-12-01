/*
 * @Author: czy0729
 * @Date: 2022-08-26 10:03:17
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 */
import { _ } from '@stores'
import { rc } from '@utils/dev'
import { COMPONENT as PARENT } from '../ds'

export const COMPONENT = rc(PARENT, 'Series')

export const COVER_WIDTH = _.device(26, 40)

export const COVER_HEIGHT = Math.floor(COVER_WIDTH * 1.4)

/** 关系条目展示优先级 */
export const RELATION_KEYS = [
  'subjectPrev',
  'subjectAfter',
  'subjectAnime',
  'subjectDiff',
  'subjectBook'
] as const
