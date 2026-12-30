/*
 * @Author: czy0729
 * @Date: 2019-06-10 22:00:06
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-25 05:12:59
 */
import { Suspense } from 'react'
import { observer } from 'mobx-react'
import { Component } from '@components'
import { useStore } from '@stores'
import { cnjp } from '@utils'
import { TITLE_LIKE } from '../../ds'
import BlockAnchor from '../block-anchor'
import Split from '../split'
import Like from './like'

import type { Ctx } from '../../types'
import type { Props } from './types'

function LikeWrap({ onBlockRef }: Props) {
  const { $, navigation } = useStore<Ctx>()

  if (!$.showLike[1]) return null

  return (
    <Suspense fallback={null}>
      <Component id='screen-subject-like'>
        <BlockAnchor title={TITLE_LIKE} onBlockRef={onBlockRef} />

        <Like
          navigation={navigation}
          showLike={$.showLike[0]}
          subjectId={$.subjectId}
          like={$.like}
          typeCn={$.type}
          name={cnjp($.cn, $.jp)}
        />

        <Split />
      </Component>
    </Suspense>
  )
}

export default observer(LikeWrap)
