/*
 * @Author: czy0729
 * @Date: 2026-12-01 00:00:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 条目头部数据派生
 */
import { useCallback } from 'react'
import { systemStore } from '@stores'
import { copy } from '@utils'
import { t } from '@utils/fetch'
import { useInsets } from '@utils/hooks'
import { TITLE_HEAD } from '../../ds'
import { getTitleMetrics } from './utils'

import type { ViewInstance } from 'react-native'
import type { Ctx, HandleBlockRef } from '../../types'

/** 区块锚点 ref */
export function useHeadRef(onBlockRef: HandleBlockRef) {
  return useCallback((ref: ViewInstance | null) => onBlockRef(ref, TITLE_HEAD), [onBlockRef])
}

/** 复制标题并埋点 */
export function useCopyTitle(subjectId: number) {
  return useCallback(
    (text: string) => {
      copy(text)

      t('条目.复制标题', {
        subjectId
      })
    },
    [subjectId]
  )
}

/** 条目头部数据 */
export function useHeadData($: Ctx['$']) {
  const { statusBarHeight } = useInsets()
  const { subjectShowAirdayMonth, pinnedGameDuration, showRelation, hideScore } =
    systemStore.setting

  // 书籍需要显示连载时间段
  let year = subjectShowAirdayMonth ? $.yearAndMount : $.year
  if (year && $.subjectTypeValue === 'book') {
    const end = subjectShowAirdayMonth ? $.yearAndMountEnd : $.end
    if (end && end !== year) year = `${year.replace('-', '/')} - ${end.replace('-', '/')}`
  }

  // 游戏时长：VNDB 默认 pin，否则使用 pinnedGameDuration
  const { vndb } = $.state.gameDuration
  const gameDuration = vndb
    ? $.state.gameDuration.vndb || ''
    : pinnedGameDuration
    ? $.state.gameDuration[pinnedGameDuration] || ''
    : ''

  return {
    statusBarHeight,
    hideScore,
    pinnedGameDuration: vndb ? ('vndb' as const) : pinnedGameDuration,
    year,
    gameDuration,
    ...getTitleMetrics({
      cn: $.cn || '',
      jp: $.jp || '',
      release: $.release || '',
      titleLabel: $.titleLabel || '',
      subjectPrev: $.subjectPrev,
      subjectAfter: $.subjectAfter,
      subjectSeries: $.subjectSeries,
      showRelation: !!showRelation,
      isMusic: $.type === '音乐'
    })
  }
}
