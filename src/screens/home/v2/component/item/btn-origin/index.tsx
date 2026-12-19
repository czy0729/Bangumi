/*
 * @Author: czy0729
 * @Date: 2021-01-21 14:49:43
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-20 00:35:29
 */
import { useCallback } from 'react'
import { observer } from 'mobx-react'
import { Flex, Heatmap, Iconfont } from '@components'
import { Popover } from '@_'
import { systemStore, useStore } from '@stores'
import { useStableValue } from '@utils/hooks'
import { MODEL_SUBJECT_TYPE } from '@constants'
import {
  TEXT_ADD_REMINDER,
  TEXT_COLLAPSE_ALL,
  TEXT_EXPAND_ALL,
  TEXT_EXPORT_SCHEDULE,
  TEXT_PIN,
  TEXT_UNPIN
} from '../../../store/ds'
import { styles } from './styles'

import type { SubjectTypeCn } from '@types'
import type { Ctx } from '../../../types'
import type { Props } from './types'

function BtnOrigin({ subjectId }: Props) {
  const { $ } = useStore<Ctx>()

  const handleSelect = useCallback(
    (label: string) => {
      $.onPopover(label, subjectId)
    },
    [$, subjectId]
  )

  const isHidden = systemStore.setting.homeOrigin === -1
  const content = useStableValue(
    isHidden
      ? null
      : (() => {
          const subject = $.subject(subjectId)
          const title = MODEL_SUBJECT_TYPE.getTitle<SubjectTypeCn>(subject.type)
          const isAnime = ['动画', '三次元'].includes(title)
          const isPinned = !!$.topMap[subjectId]

          const origins = [...$.actions(subjectId).map(item => item.name)]
          if (systemStore.setting.homeOrigin === true) {
            origins.push(
              ...$.onlineOrigins(subjectId).map(item =>
                typeof item === 'object' ? item.name : item
              )
            )
          }

          const menuData: string[] = [...origins, isPinned ? TEXT_UNPIN : TEXT_PIN]
          if (isAnime) {
            menuData.push(TEXT_EXPAND_ALL, TEXT_COLLAPSE_ALL)

            const hasUnairedEpisodes = subject?.eps?.some(
              item => item.type === 0 && item.status === 'NA'
            )
            if (hasUnairedEpisodes) menuData.push(TEXT_ADD_REMINDER)

            if (systemStore.setting.exportICS && subject?.eps?.length) {
              menuData.push(TEXT_EXPORT_SCHEDULE)
            }
          }

          return { menuData, hasOrigins: origins.length > 1 }
        })()
  )

  if (!content) return null

  return (
    <Popover key={subjectId} style={styles.touch} data={content.menuData} onSelect={handleSelect}>
      <Flex style={styles.btn} justify='center'>
        <Iconfont
          style={styles.icon}
          name={content.hasOrigins ? 'md-airplay' : 'md-menu'}
          size={content.hasOrigins ? 17 : 21}
        />
      </Flex>
      <Heatmap right={55} bottom={-7} id='首页.搜索源' />
    </Popover>
  )
}

export default observer(BtnOrigin)
