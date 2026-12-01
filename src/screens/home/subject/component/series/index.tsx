
/*
 * @Author: czy0729
 * @Date: 2019-03-23 04:30:59
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-01 00:00:00
 *
 * 系列条目入口 (关系分支 / 系列兜底)
 */
import { observer } from 'mobx-react'
import { Flex } from '@components'
import { IconRelation } from '@_'
import { systemStore, useStore } from '@stores'
import { cnjp } from '@utils'
import Relation from './relation'
import SeriesLink from './series-link'
import { COMPONENT } from './ds'
import { getRelations } from './utils'
import { styles } from './styles'

import type { Ctx } from '../../types'
import type { Props } from './types'

function SeriesWrap({ size }: Props) {
  const { $ } = useStore<Ctx>(COMPONENT)

  const { showRelation } = systemStore.setting
  if (showRelation === -1) return null

  const elLink = (
    <IconRelation
      style={styles.icon}
      subjectId={$.subjectId}
      type={$.subjectType}
      name={cnjp($.cn, $.jp)}
    />
  )
  if (!$.hasSeries) {
    return (
      <Flex>
        <Flex.Item />
        {elLink}
      </Flex>
    )
  }

  const {
    subjectPrev,
    subjectAfter,
    subjectAnime,
    subjectDiff,
    subjectBook,
    subjectSeries
  } = getRelations($)
  const hasRelation = !!(subjectPrev || subjectAfter || subjectAnime || subjectDiff || subjectBook)

  return (
    <Flex>
      <Flex.Item>
        {hasRelation ? (
          <Relation
            showRelation={showRelation}
            subjectPrev={subjectPrev}
            subjectAfter={subjectAfter}
            subjectAnime={subjectAnime}
            subjectDiff={subjectDiff}
            subjectBook={subjectBook}
          />
        ) : (
          !!subjectSeries && (
            <SeriesLink subjectSeries={subjectSeries} subjectId={$.subjectId} size={size} />
          )
        )}
      </Flex.Item>
      {elLink}
    </Flex>
  )
}

export default observer(SeriesWrap)
