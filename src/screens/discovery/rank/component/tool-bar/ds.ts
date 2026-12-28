/*
 * @Author: czy0729
 * @Date: 2024-02-28 04:30:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-28 21:00:00
 *
 * 排行榜排序与类型
 */
import { SUBJECT_TYPE, TAG_ORDERBY } from '@constants'

export const DATA_SORT = TAG_ORDERBY.map(item => item.label)

export const DATA_TYPE = SUBJECT_TYPE.map(item => item.title)
