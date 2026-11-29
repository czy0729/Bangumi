/*
 * @Author: czy0729
 * @Date: 2026-10-03 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 19:35:00
 *
 * 页面常量: 筛选维度与分组
 */
import { arrGroupByColumn } from '@utils'
import {
  REAL_COLLECTED,
  REAL_COUNTS,
  REAL_FORM,
  REAL_NSFW,
  REAL_REGION,
  REAL_SORT,
  REAL_TAGS,
  REAL_YEAR
} from '@utils/subject/real'

export const COMPONENT = 'Real'

export const ADVANCE_LIMIT = 60

/** 标签三行分组 (横向滚动, 三行同显, 同 music 的 MUSIC_TAG_GROUP) */
const REAL_TAG_GROUP = arrGroupByColumn(REAL_TAGS)

/** 筛选行顺序统一见 web/standalone/DIMENSIONS.md §一.8 */
export const filterDS = [
  {
    title: '地区',
    type: 'region',
    data: REAL_REGION,
    nums: REAL_COUNTS.region
  },
  {
    title: '年份',
    type: 'year',
    data: REAL_YEAR,
    nums: REAL_COUNTS.year,
    always: true
  },
  {
    title: '形式',
    type: 'form',
    data: REAL_FORM,
    nums: REAL_COUNTS.form
  },
  {
    title: '标签',
    type: 'tag',
    data: REAL_TAG_GROUP,
    nums: REAL_COUNTS.tag,
    multiple: true
  },
  {
    title: '分级',
    type: 'x',
    data: REAL_NSFW,
    nums: REAL_COUNTS.x
  },
  {
    title: '排序',
    type: 'sort',
    data: REAL_SORT,
    always: true
  },
  {
    title: '收藏',
    type: 'collected',
    data: REAL_COLLECTED
  }
] as const

export const HM = ['real', 'Real'] as const
