/*
 * @Author: czy0729
 * @Date: 2026-10-04 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-11-29 19:35:00
 *
 * 页面常量: 筛选维度与分组
 */
import { arrGroupByColumn } from '@utils'
import {
  WENKU_ANIME,
  WENKU_AUTHORS,
  WENKU_CATES,
  WENKU_COLLECTED,
  WENKU_COUNTS,
  WENKU_NSFW,
  WENKU_PUBLISHERS,
  WENKU_SORT,
  WENKU_TAGS,
  WENKU_VOL,
  WENKU_YEAR
} from '@utils/subject/wenku'

export const COMPONENT = 'Wenku'

export const ADVANCE_LIMIT = 60

/** 标签三行分组 (横向滚动, 三行同显, 同 music / real / manga 的 TAG_GROUP) */
const WENKU_TAG_GROUP = arrGroupByColumn(WENKU_TAGS)

/** 出版社两行分组 */
const WENKU_PUBLISHER_GROUP = arrGroupByColumn(WENKU_PUBLISHERS, 2)

/** 作者两行分组 */
const WENKU_AUTHOR_GROUP = arrGroupByColumn(WENKU_AUTHORS, 2)

/** 文库方两行分组 */
const WENKU_CATE_GROUP = arrGroupByColumn(WENKU_CATES, 2)

/** 筛选行顺序统一见 web/standalone/DIMENSIONS.md §一.8 */
export const filterDS = [
  {
    title: '开始',
    type: 'start',
    data: WENKU_YEAR,
    nums: WENKU_COUNTS.start,
    always: true
  },
  {
    title: '更新',
    type: 'update',
    data: WENKU_YEAR,
    nums: WENKU_COUNTS.update
  },
  {
    title: '结束',
    type: 'end',
    data: WENKU_YEAR,
    nums: WENKU_COUNTS.end
  },
  {
    title: '出版',
    type: 'publisher',
    data: WENKU_PUBLISHER_GROUP,
    nums: WENKU_COUNTS.publisher,
    multiple: true
  },
  {
    title: '文库',
    type: 'cate',
    data: WENKU_CATE_GROUP,
    nums: WENKU_COUNTS.cate,
    multiple: true
  },
  {
    title: '标签',
    type: 'tag',
    data: WENKU_TAG_GROUP,
    nums: WENKU_COUNTS.tag,
    multiple: true
  },
  {
    title: '卷数',
    type: 'vol',
    data: WENKU_VOL,
    nums: WENKU_COUNTS.vol
  },
  {
    title: '作者',
    type: 'author',
    data: WENKU_AUTHOR_GROUP,
    nums: WENKU_COUNTS.author,
    multiple: true
  },
  {
    title: '动画',
    type: 'anime',
    data: WENKU_ANIME,
    nums: WENKU_COUNTS.anime
  },
  {
    title: '分级',
    type: 'x',
    data: WENKU_NSFW,
    nums: WENKU_COUNTS.x
  },
  {
    title: '排序',
    type: 'sort',
    data: WENKU_SORT,
    always: true
  },
  {
    title: '收藏',
    type: 'collected',
    data: WENKU_COLLECTED
  }
] as const

export const HM = ['wenku', 'Wenku'] as const
