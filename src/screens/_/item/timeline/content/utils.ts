/*
 * @Author: czy0729
 * @Date: 2026-12-31 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-31 00:00:00
 *
 * 时间胶囊内容区贴贴参数
 */
import { LIKES_OFFSETS } from '../ds'

import type { Props } from './types'

/** 组装贴贴列表参数 */
export function getLikesProps(like: Props['like'], formhash: Props['formhash']) {
  return {
    show: true,
    topicId: like.mainId,
    id: like.relatedId,
    formhash,
    likeType: like.type,
    offsets: LIKES_OFFSETS
  }
}
