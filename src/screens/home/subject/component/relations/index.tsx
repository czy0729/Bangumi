/*
 * @Author: czy0729
 * @Date: 2019-04-08 10:38:04
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-25 05:13:46
 */
import { Suspense } from 'react'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { useStore } from '@stores'
import { cnjp } from '@utils'
import { TITLE_RELATIONS } from '../../ds'
import BlockAnchor from '../block-anchor'
import Split from '../split'
import Relations from './relations'

import type { Ctx } from '../../types'
import type { Props } from './types'

/** 区块上间距 */
const RELATIONS_STYLE = { marginTop: 12 } as const

function RelationsWrap({ onBlockRef }: Props) {
  const { $, navigation } = useStore<Ctx>()

  if (!$.showRelations[1]) return null

  return (
    <Suspense fallback={null}>
      <Component id='screen-subject-relations'>
        <BlockAnchor title={TITLE_RELATIONS} onBlockRef={onBlockRef} />
        <Relations
          navigation={navigation}
          showRelations={$.showRelations[0]}
          subjectId={$.subjectId}
          relations={$.relations}
          typeCn={$.type}
          name={cnjp($.cn, $.jp)}
        />
        <Split style={RELATIONS_STYLE} />
      </Component>
    </Suspense>
  )
}

export default observer(RelationsWrap)
