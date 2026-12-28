/*
 * @Author: czy0729
 * @Date: 2026-12-28 21:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 各类型的高级筛选
 */
import {
  DATA_ANIME_AREA,
  DATA_ANIME_TAG,
  DATA_ANIME_TARGET,
  DATA_CLASSIFICATION,
  DATA_GAME_TAG,
  DATA_GAME_TARGET,
  DATA_REAL_AREA,
  DATA_SOURCE,
  DATA_THEME,
  RANK_ANIME_FILTER,
  RANK_BOOK_FILTER,
  RANK_BOOK_FILTER_SUB,
  RANK_GAME_FILTER,
  RANK_GAME_FILTER_SUB,
  RANK_REAL_FILTER
} from '@constants'

import type { DEFAULT_FILTERS } from '../../store/ds'
import type { RankType } from '../../types'

export const EVENTS = {
  filter: '排行榜.筛选选择',
  filterSub: '排行榜.二级分类选择',
  source: '排行榜.来源选择',
  tag: '排行榜.公共标签选择',
  theme: '排行榜.题材选择',
  area: '排行榜.地区选择',
  target: '排行榜.受众选择',
  classification: '排行榜.分级选择'
} as const

function row<K extends keyof typeof DEFAULT_FILTERS>(
  key: K,
  title: string,
  options: readonly (
    | (typeof DEFAULT_FILTERS)[K]
    | { label: string; value: (typeof DEFAULT_FILTERS)[K] }
  )[],
  minChars: number = 4
) {
  return {
    key,
    title,
    minChars,
    labels: options.map(item => (typeof item === 'string' ? item : item.label)),
    values: options.map(item => (typeof item === 'string' ? item : item.value))
  }
}

export const FILTERS: Record<RankType, ReturnType<typeof row>[]> = {
  anime: [
    row('filter', '分类', RANK_ANIME_FILTER),
    row('source', '来源', DATA_SOURCE, 3),
    row('tag', '公共标签', DATA_ANIME_TAG, 3),
    row('area', '地区', DATA_ANIME_AREA),
    row('target', '受众', DATA_ANIME_TARGET, 3)
  ],
  book: [row('filter', '分类', RANK_BOOK_FILTER), row('filterSub', '系列', RANK_BOOK_FILTER_SUB)],
  game: [
    row('filter', '分类', RANK_GAME_FILTER, 3),
    row('filterSub', '平台', RANK_GAME_FILTER_SUB, 8),
    row('tag', '公共标签', DATA_GAME_TAG, 5),
    row('target', '受众', DATA_GAME_TARGET, 5),
    row('classification', '分级', DATA_CLASSIFICATION)
  ],
  real: [
    row('filter', '分类', RANK_REAL_FILTER),
    row('theme', '题材', DATA_THEME),
    row('area', '地区', DATA_REAL_AREA)
  ],
  music: []
}
