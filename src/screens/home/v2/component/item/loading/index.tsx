/*
 * @Author: czy0729
 * @Date: 2024-01-20 09:42:02
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-12-09 01:39:15
 */
import { observer } from 'mobx-react'
import { Loading as LoadingComp } from '@components'
import { _, useStore } from '@stores'

import type { Ctx } from '../../../types'
import type { Props } from './types'

function Loading({ subjectId }: Props) {
  const { $ } = useStore<Ctx>()

  if (!$.isItemFetching(subjectId)) return null

  return <LoadingComp.Medium color={_.colorSub} />
}

export default observer(Loading)
