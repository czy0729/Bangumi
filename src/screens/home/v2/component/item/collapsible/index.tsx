/*
 * @Author: czy0729
 * @Date: 2024-01-20 08:29:00
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:08
 */
import { observer } from 'mobx-react'
import { Collapsible as CollapsibleComp } from '@components'
import { numbersOfLine } from '@_/base/eps/ds'
import { useStore } from '@stores'
import Eps from '../eps'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Collapsible({ subjectId, isFirst }: Props) {
  const { $ } = useStore<Ctx>()

  return (
    <CollapsibleComp
      key={String(Math.floor(Number($.epsCount(subjectId, true)) / numbersOfLine))}
      collapsed={!$.isItemExpanded(subjectId)}
    >
      <Eps subjectId={subjectId} isFirst={isFirst} />
    </CollapsibleComp>
  )
}

export default observer(Collapsible)
